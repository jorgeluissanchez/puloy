// Limpia el SVG del desfile (trazado automático) y lo separa en capas animables. No genera rasters: se sirve vectorial.
// Uso: pnpm ilustraciones
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import sharp from "sharp"

const DIR = "assets-fuente/ilustraciones"
const ORIGINAL = `${DIR}/desfile-carnaval.original.svg`
const LIMPIO = `${DIR}/desfile-carnaval.svg`
const AREA_MINIMA = 16 // px² de caja: puntos sueltos del trazado automático
const TEXTO_PERSONAJES = { x0: 120, y0: 400, x1: 380, y1: 480 }
// Recorte del dibujo útil (sin margen blanco ni el rótulo «PERSONAJES»).
const RECORTE = { x: 0, y: 470, w: 3168, h: 1530 }

/** Personajes de izquierda a derecha por el centro de su caja (x en px del lienzo). */
const PERSONAJES = [
  ["rey-momo", 0, 640],
  ["reina-azul", 640, 860],
  ["cumbiambera-rosa", 860, 1230],
  ["cumbiambera-azul", 1230, 1420],
  ["garabato", 1420, 1600],
  ["marimonda", 1600, 1960],
  ["congo", 1960, 2280],
  ["torito-negro-de-lanza", 2280, 2420],
  ["guerrero-escudo-leon", 2420, 2700],
  ["tamborero", 2700, 3168],
]

const svg = readFileSync(ORIGINAL, "utf8")
const caminos = [...svg.matchAll(/<path\b([^>]*?)d="([^"]*)"[^>]*>(?:<\/path>)?/g)].map((m) => {
  const fill = /fill="([^"]+)"/.exec(m[1])?.[1] ?? "#000"
  const nums = m[2].match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity
  for (let i = 0; i + 1 < nums.length; i += 2) {
    x0 = Math.min(x0, nums[i])
    x1 = Math.max(x1, nums[i])
    y0 = Math.min(y0, nums[i + 1])
    y1 = Math.max(y1, nums[i + 1])
  }
  const d = m[2]
    .replace(/\s+/g, " ")
    .replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n) * 10) / 10))
    .trim()
  return { fill: corto(fill), d, x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }
})

function corto(hex) {
  const h = hex.toLowerCase()
  return /^#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3$/.test(h) ? `#${h[1]}${h[3]}${h[5]}` : h
}
const rgb = (hex) => {
  const h =
    hex.length === 4
      ? hex
          .slice(1)
          .split("")
          .map((c) => c + c)
          .join("")
      : hex.slice(1)
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
const esAmarillo = (hex) => {
  const [r, g, b] = rgb(hex)
  return r > 200 && g > 150 && b < 110
}
const esBlanco = (hex) => rgb(hex).every((c) => c > 235)

const fondo = caminos.filter((c) => c.w > 3000 && c.h > 2300)
const dentro = (c, r) => c.x0 >= r.x0 && c.x1 <= r.x1 && c.y0 >= r.y0 && c.y1 <= r.y1
const utiles = caminos.filter(
  (c) =>
    !fondo.includes(c) &&
    c.w * c.h >= AREA_MINIMA &&
    !dentro(c, TEXTO_PERSONAJES) &&
    !(esBlanco(c.fill) && c.w * c.h > 2e6),
)

// Mariposas: piezas amarillas pequeñas en la franja alta; las cercanas forman una mariposa.
const capas = new Map()
const poner = (id, c) => capas.set(id, [...(capas.get(id) ?? []), c])
const mariposas = []
for (const c of utiles) {
  if (
    esAmarillo(c.fill) &&
    c.w < 110 &&
    c.h < 110 &&
    c.cy < 1150 &&
    !(c.cx > 450 && c.cx < 1250 && c.cy > 520) &&
    !(c.cx > 1500 && c.cx < 2100 && c.cy > 420)
  ) {
    const cerca = mariposas.find((m) => Math.abs(m.cx - c.cx) < 60 && Math.abs(m.cy - c.cy) < 60)
    if (cerca) cerca.piezas.push(c)
    else mariposas.push({ cx: c.cx, cy: c.cy, piezas: [c] })
    continue
  }
  if (c.cy > 1700 && c.w < 160 && c.h < 160) poner("fondo-flores", c)
  else if (c.cy < 950 && c.cx > 450 && c.cx < 1250) poner("fuegos-artificiales-1", c)
  else if (c.cy < 800 && c.cx > 1500 && c.cx < 2100) poner("fuegos-artificiales-2", c)
  else {
    const [id] = PERSONAJES.find(([, a, b]) => c.cx >= a && c.cx < b) ?? PERSONAJES.at(-1)
    poner(id, c)
  }
}
mariposas.toSorted((a, b) => a.cx - b.cx).forEach((m, i) => capas.set(`mariposa-${i + 1}`, m.piezas))

// Une en un solo path las piezas consecutivas del mismo color (mismo orden de pintado: no cambia el dibujo).
function grupo(id, piezas) {
  const orden = utiles.filter((c) => piezas.includes(c))
  const trozos = []
  for (const c of orden) {
    const ultimo = trozos.at(-1)
    if (ultimo && ultimo.fill === c.fill) ultimo.d += ` ${c.d}`
    else trozos.push({ fill: c.fill, d: c.d })
  }
  return `<g id="${id}">${trozos.map((t) => `<path fill="${t.fill}" d="${t.d}"/>`).join("")}</g>`
}

// El orden de pintado importa: cada capa conserva la posición de su primera pieza en el original.
const ordenCapas = [...capas.entries()].toSorted(([, a], [, b]) => utiles.indexOf(a[0]) - utiles.indexOf(b[0]))
const caja = `${RECORTE.x} ${RECORTE.y} ${RECORTE.w} ${RECORTE.h}`
const cuerpo = ordenCapas.map(([id, piezas]) => grupo(id, piezas)).join("\n")
writeFileSync(
  LIMPIO,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caja}" width="${RECORTE.w}" height="${RECORTE.h}">\n${cuerpo}\n</svg>\n`,
)

mkdirSync(`${DIR}/personajes`, { recursive: true })
for (const [id, ,] of PERSONAJES) {
  const piezas = capas.get(id) ?? []
  if (piezas.length === 0) continue
  const x0 = Math.min(...piezas.map((p) => p.x0)),
    y0 = Math.min(...piezas.map((p) => p.y0))
  const x1 = Math.max(...piezas.map((p) => p.x1)),
    y1 = Math.max(...piezas.map((p) => p.y1))
  writeFileSync(
    `${DIR}/personajes/${id}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${(x1 - x0).toFixed(0)} ${(y1 - y0).toFixed(0)}">${grupo(id, piezas)}</svg>\n`,
  )
}

// Comprobación: el limpio sobre blanco frente al original recortado.
const ancho = 1200
const antes = await sharp(ORIGINAL, { limitInputPixels: false })
  .extract({ left: RECORTE.x, top: RECORTE.y, width: RECORTE.w, height: RECORTE.h })
  .resize({ width: ancho })
  .flatten({ background: "#fff" })
  .raw()
  .toBuffer()
const despues = await sharp(LIMPIO, { limitInputPixels: false })
  .resize({ width: ancho })
  .flatten({ background: "#fff" })
  .raw()
  .toBuffer()
let distintos = 0
for (let i = 0; i < antes.length; i += 3) {
  if (
    Math.abs(antes[i] - despues[i]) +
      Math.abs(antes[i + 1] - despues[i + 1]) +
      Math.abs(antes[i + 2] - despues[i + 2]) >
    48
  )
    distintos++
}
const pct = (100 * distintos) / (antes.length / 3)

const kb = (f) => Math.round(readFileSync(f).length / 1024)
console.log(
  `paths: ${caminos.length} → ${utiles.length} (capas ${capas.size}, mariposas ${mariposas.length}); ` +
    `peso ${kb(ORIGINAL)} KB → ${kb(LIMPIO)} KB; píxeles distintos ${pct.toFixed(2)} %`,
)
