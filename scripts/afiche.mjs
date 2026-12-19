// Construye el afiche oficial 2027 como pieza editable y animable a partir de los dos originales del cliente:
// ilustración y mariposas del vectorial completo (1080 × 834) y el bloque de marca de la exportación de Figma
// (792 × 612), cuyos vectores de texto son mejores. Genera también las capas vectoriales que sirve el login.
// Uso: pnpm afiche   (los *.original.svg no se tocan; nada se rasteriza para servir)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import sharp from "sharp"
import { cajaDePath } from "./caja-path.mjs"

const DIR = "assets-fuente/ilustraciones"
const SERVIR = "public/ilustraciones/afiche"
const ORIGINAL = `${DIR}/afiche-carnaval-2027.original.svg`
const ORIGINAL_TEXTO = `${DIR}/afiche-carnaval-2027-texto.original.svg`
const SALIDA = `${DIR}/afiche-carnaval-2027.svg`

/** Paleta real del afiche: los fills casi iguales del trazado se llevan al más cercano (si está cerca). */
const PALETA = {
  amarillo: "#ffc603",
  rojo: "#fe0405",
  verde: "#01a934",
  azul: "#01b1ee",
  "azul-oscuro": "#0d2436",
  negro: "#030202",
  blanco: "#ffffff",
}
const rgb = (h) => [1, 3, 5].map((k) => Number.parseInt(h.slice(k, k + 2), 16))
const distancia = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]))
const largo = (h) => (h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h)
function normalizar(hex) {
  const h = largo(hex.toLowerCase() === "white" ? "#ffffff" : hex.toLowerCase())
  const [nombre, valor] = Object.entries(PALETA).toSorted(([, a], [, b]) => distancia(h, a) - distancia(h, b))[0]
  return distancia(h, valor) < 48 ? { fill: valor, clase: `c-${nombre}` } : { fill: h, clase: "" }
}
const dos = (d) => d.replace(/-?\d*\.\d{3,}/g, (n) => String(Math.round(Number(n) * 100) / 100))

const leer = (texto) =>
  [...texto.matchAll(/<path\b[^>]*?\sd="([^"]+)"[^>]*\/>/g)].map((m, i) => {
    const fill = /fill="([^"]+)"/.exec(m[0])?.[1] ?? "#000000"
    const atributos = /fill-rule="evenodd"/.test(m[0]) ? ' fill-rule="evenodd"' : ""
    return { i, ...normalizar(fill), atributos, d: dos(m[1].replace(/\s+/g, " ").trim()), ...cajaDePath(m[1]) }
  })

// 1. Ilustración y mariposas (vectorial completo). La primera pieza es el fondo blanco de página: fuera.
const piezas = leer(readFileSync(ORIGINAL, "utf8")).slice(1)
const esAmarillo = (p) => {
  const [r, g, b] = rgb(p.fill)
  return r > 220 && g > 150 && b < 120
}
const enBloque = (p) => p.cx > 590 && p.cx < 970
const enFecha = (p) => enBloque(p) && p.cy > 544 && p.cy < 610
const LIMITE_ILUSTRACION = 500

const ilustracion = { "garabatos-fondo": [], torito: [], perro: [] }
const mariposas = []
for (const p of piezas) {
  if (p.cx < LIMITE_ILUSTRACION) {
    // Heurística por caja: el perro ocupa la franja baja central; los garabatos son trazos pequeños de color.
    const color = ["c-rojo", "c-amarillo", "c-verde", "c-azul"].includes(p.clase)
    if (p.cy > 470 && p.cx > 95) ilustracion.perro.push(p)
    else if (color && p.w * p.h < 2500) ilustracion["garabatos-fondo"].push(p)
    else ilustracion.torito.push(p)
  } else if (esAmarillo(p) && !enFecha(p)) {
    const cerca = mariposas.find((m) => Math.hypot(m.cx - p.cx, m.cy - p.cy) < 45)
    if (cerca) cerca.piezas.push(p)
    else mariposas.push({ cx: p.cx, cy: p.cy, piezas: [p] })
  } else {
    // Cuerpo oscuro pegado a una mariposa; el resto del bloque de marca se toma del otro fichero.
    const duena = mariposas.find((m) => Math.hypot(m.cx - p.cx, m.cy - p.cy) < 30 && p.w < 40)
    if (duena) duena.piezas.push(p)
    else if (!enBloque(p)) ilustracion["garabatos-fondo"].push(p)
  }
}

// 2. Bloque de marca (exportación de Figma): paths fuera de las máscaras de los JPEG, por bandas.
const ESCALA = { x: 1080 / 792, y: 834 / 612 }
const textoFigma = readFileSync(ORIGINAL_TEXTO, "utf8").replace(/<mask\b[\s\S]*?<\/mask>/g, "")
const BANDAS = [
  ["logo-alcaldia", 100, 165, "Logo de la Alcaldía de Barranquilla"],
  ["titular", 165, 398, "Carnaval de Barranquilla 2027"],
  ["fecha", 398, 448, "Feb. 6, 7, 8 y 9"],
  ["lema", 448, 500, "A otro nivel"],
]
const marca = new Map(BANDAS.map(([id]) => [id, []]))
for (const p of leer(textoFigma)) {
  if (p.x0 < 440 || p.x1 > 712 || p.y0 < 100 || p.y1 > 500) continue
  const banda = BANDAS.find(([, a, b]) => p.cy >= a && p.cy < b)
  if (banda) marca.get(banda[0]).push(p)
}

// 3. Escritura: une piezas consecutivas del mismo color (no cambia el apilado) y nombra cada capa.
// Pulido: fuera motas (< 1 u²) y halos claros fuera de paleta del trazado automático.
const esMota = (p) => (p.x1 - p.x0) * (p.y1 - p.y0) < 1
function caminos(ps, sellar = true) {
  const trozos = []
  for (const p of ps.filter((q) => !sellar || !esMota(q)).toSorted((a, b) => a.i - b.i)) {
    const ultimo = trozos.at(-1)
    if (ultimo && ultimo.fill === p.fill && ultimo.atributos === p.atributos) ultimo.d += ` ${p.d}`
    else trozos.push({ fill: p.fill, clase: p.clase, atributos: p.atributos, d: p.d })
  }
  return trozos
    .map(
      (t) =>
        `<path${t.clase ? ` class="${t.clase}"` : ""} fill="${t.fill}"${t.atributos}${sellar ? ` stroke="${t.fill}"` : ""} d="${t.d}"/>`,
    )
    .join("\n")
}
const capa = (id, titulo, contenido, extra = "") =>
  `<g id="${id}"${extra}>\n<title>${titulo}</title>\n${contenido}\n</g>`

const ordenadas = mariposas.toSorted((a, b) => a.cy - b.cy || a.cx - b.cx)
function mariposa(m, n) {
  const id = `mariposa-${String(n + 1).padStart(2, "0")}`
  const cuerpo = m.piezas.filter((p) => !esAmarillo(p))
  const alas = m.piezas.filter(esAmarillo)
  const ref = cuerpo.length > 0 ? cuerpo : m.piezas
  const px = (Math.min(...ref.map((p) => p.x0)) + Math.max(...ref.map((p) => p.x1))) / 2
  const py = (Math.min(...ref.map((p) => p.y0)) + Math.max(...ref.map((p) => p.y1))) / 2
  const izq = alas.filter((p) => p.cx < px)
  const der = alas.filter((p) => p.cx >= px)
  const partes = [
    izq.length > 0 ? `<g class="ala-izquierda">${caminos(izq)}</g>` : "",
    der.length > 0 ? `<g class="ala-derecha">${caminos(der)}</g>` : "",
    cuerpo.length > 0 ? `<g class="cuerpo">${caminos(cuerpo)}</g>` : "",
  ]
    .filter(Boolean)
    .join("\n")
  const pivote = `${px.toFixed(2)} ${py.toFixed(2)}`
  const origen = ` data-pivote="${pivote}" style="transform-box: view-box; transform-origin: ${px.toFixed(2)}px ${py.toFixed(2)}px"`
  return { id, alasSeparadas: izq.length > 0 && der.length > 0, svg: capa(id, `Mariposa ${n + 1}`, partes, origen) }
}
const listaMariposas = ordenadas.map(mariposa)

const visibles = piezas.filter((p) => p.cx < LIMITE_ILUSTRACION || mariposas.some((m) => m.piezas.includes(p)))
const yMin = Math.floor(Math.min(...visibles.map((p) => p.y0))) - 2
const yMax = Math.ceil(Math.max(...visibles.map((p) => p.y1))) + 2
const caja = { x: 0, y: yMin, w: 1080, h: yMax - yMin }
const vista = `${caja.x} ${caja.y} ${caja.w} ${caja.h}`
const escalaMarca = ` transform="scale(${ESCALA.x.toFixed(5)} ${ESCALA.y.toFixed(5)})"`

const bloques = {
  "garabatos-fondo": capa("garabatos-fondo", "Garabatos de color del fondo", caminos(ilustracion["garabatos-fondo"])),
  torito: capa("torito", "Torito", caminos(ilustracion.torito)),
  perro: capa("perro", "Perro disfrazado", caminos(ilustracion.perro)),
  mariposas: capa("mariposas", "Mariposas amarillas", listaMariposas.map((m) => m.svg).join("\n")),
  ...Object.fromEntries(BANDAS.map(([id, , , titulo]) => [id, capa(id, titulo, caminos(marca.get(id), false))])),
}
const estilos = Object.entries(PALETA)
  .map(([n, v]) => `.c-${n}{fill:${v}}`)
  .concat("path[stroke]{stroke-width:.25;stroke-linejoin:round;paint-order:stroke}")
  .join("")
const leyenda = Object.entries(PALETA)
  .map(([n, v]) => `${n} ${v}`)
  .join(", ")
const documento = (partes) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vista}">
<title>Afiche oficial del Carnaval de Barranquilla 2027</title>
<desc>Entregado por el cliente para Puloy. Capas de atrás hacia delante: ilustración (garabatos, torito, perro), mariposas y marca (logo de la Alcaldía, titular, fecha y lema). Paleta: ${leyenda}.</desc>
<defs><style>${estilos}</style></defs>
${partes}
</svg>
`
// La ilustración conserva el orden de pintado original (los personajes se entrelazan): cada tramo seguido de
// piezas de un mismo personaje es un <g class="parte-…">, así se selecciona todo el torito con .parte-torito.
const personajeDe = new Map(Object.entries(ilustracion).flatMap(([id, ps]) => ps.map((q) => [q, id])))
const tramos = []
for (const q of [...personajeDe.keys()].toSorted((a, b) => a.i - b.i)) {
  const id = personajeDe.get(q)
  const ultimo = tramos.at(-1)
  if (ultimo && ultimo.id === id) ultimo.ps.push(q)
  else tramos.push({ id, ps: [q] })
}
const ilustracionSvg = capa(
  "ilustracion",
  "Ilustración: torito, perro y garabatos (por tramos en el orden de pintado)",
  tramos.map((t) => `<g class="parte-${t.id}">\n${caminos(t.ps)}\n</g>`).join("\n"),
)
const marcaSvg = (ids) => capa("marca", "Marca", ids.map((id) => bloques[id]).join("\n"), escalaMarca)
const completo = [ilustracionSvg, bloques.mariposas, marcaSvg(["logo-alcaldia", "titular", "fecha", "lema"])].join("\n")
writeFileSync(SALIDA, documento(completo))

// Personajes sueltos, recortados a su caja.
mkdirSync(`${DIR}/personajes`, { recursive: true })
function recortado(ps, contenido) {
  const x0 = Math.floor(Math.min(...ps.map((p) => p.x0)))
  const y0 = Math.floor(Math.min(...ps.map((p) => p.y0)))
  const x1 = Math.ceil(Math.max(...ps.map((p) => p.x1)))
  const y1 = Math.ceil(Math.max(...ps.map((p) => p.y1)))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}"><defs><style>${estilos}</style></defs>\n${contenido}\n</svg>\n`
}
writeFileSync(`${DIR}/personajes/torito.svg`, recortado(ilustracion.torito, bloques.torito))
writeFileSync(`${DIR}/personajes/perro.svg`, recortado(ilustracion.perro, bloques.perro))
writeFileSync(`${DIR}/personajes/mariposa.svg`, recortado(ordenadas[0].piezas, listaMariposas[0].svg))

const sinTitulos = (s) => s.replace(/<title>[^<]*<\/title>\n?/g, "").replace(/<desc>[^<]*<\/desc>\n?/, "")

// Capas sueltas para el login (cada una con su caja): el encuadre se compone con CSS por pantalla.
const cajaDe = (ps, e = { x: 1, y: 1 }) => {
  const x0 = Math.floor(Math.min(...ps.map((p) => p.x0)) * e.x) - 1
  const y0 = Math.floor(Math.min(...ps.map((p) => p.y0)) * e.y) - 1
  const x1 = Math.ceil(Math.max(...ps.map((p) => p.x1)) * e.x) + 1
  const y1 = Math.ceil(Math.max(...ps.map((p) => p.y1)) * e.y) + 1
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}
const suelta = (k, contenido) =>
  sinTitulos(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${k.x} ${k.y} ${k.w} ${k.h}" width="${k.w}" height="${k.h}"><defs><style>${estilos}</style></defs>\n${contenido}\n</svg>\n`,
  )
mkdirSync(`${SERVIR}/capas`, { recursive: true })
const cajas = {}
const ilus = Object.values(ilustracion).flat()
cajas.escena = cajaDe(ilus)
writeFileSync(`${SERVIR}/capas/escena.svg`, suelta(cajas.escena, ilustracionSvg))
// Garabatos del fondo y personajes sueltos para el resto de pantallas (bordes y un momento ilustrado).
for (const id of ["garabatos-fondo", "torito", "perro"]) {
  const nombre = id === "garabatos-fondo" ? "garabatos" : id
  cajas[nombre] = cajaDe(ilustracion[id])
  writeFileSync(`${SERVIR}/capas/${nombre}.svg`, suelta(cajas[nombre], caminos(ilustracion[id])))
}
for (const id of ["logo-alcaldia", "titular", "fecha", "lema"]) {
  cajas[id] = cajaDe(marca.get(id), ESCALA)
  writeFileSync(`${SERVIR}/capas/${id}.svg`, suelta(cajas[id], marcaSvg([id])))
}
// Aleteo dentro del propio SVG (funciona servido como <img>): cada ala se pliega hacia el eje del cuerpo,
// bajada rápida y subida lenta; tras varios aleteos, una pausa «posada» con un aleteo lento. El cuerpo no se mueve.
function aleteo(n, minimo) {
  const rapidos = 7 + (n % 4)
  const total = rapidos * 0.62 + 2.6
  const marcas = []
  let t = 0
  for (let k = 0; k < rapidos; k++) {
    marcas.push([t, 1], [t + 0.62 * 0.35, minimo])
    t += 0.62
  }
  marcas.push([t, 1], [t + 1.1, 1], [t + 1.8, (1 + minimo) / 2], [total, 1])
  const pasos = (paso) => marcas.map(([s, x]) => `${((s / total) * 100).toFixed(2)}%{${paso(x)}}`).join("")
  return { total: total.toFixed(2), pasos }
}
// Puntos opacos de unas piezas, en coordenadas del afiche (a 1/4 de px).
async function puntosOpacos(capas, k) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${k.x} ${k.y} ${k.w} ${k.h}" width="${k.w * 4}" height="${k.h * 4}">${caminos(capas, false)}</svg>`
  const { data, info } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const puntos = []
  for (let q = 0; q < info.width * info.height; q++)
    if (data[q * 4 + 3] > 128) puntos.push([k.x + (q % info.width) / 4, k.y + Math.floor(q / info.width) / 4])
  return puntos
}
// Reparto del ala a cada lado del eje del cuerpo: si uno de los lados apenas tiene ala, la mariposa se ve de lado.
async function equilibrioDeAlas(alas, k, px, py, alfa) {
  const r = (alfa * Math.PI) / 180
  const lados = (await puntosOpacos(alas, k)).map(([x, y]) => (x - px) * Math.cos(r) + (y - py) * Math.sin(r) < 0)
  const izq = lados.filter(Boolean).length
  return Math.min(izq, lados.length - izq) / Math.max(izq, lados.length - izq, 1)
}
// Eje principal del cuerpo, medido sobre sus píxeles (los paths mezclan comandos relativos).
async function anguloDelCuerpo(cuerpo, k) {
  if (cuerpo.length === 0) return 0
  const puntos = await puntosOpacos(cuerpo, k)
  const n = puntos.length
  const suma = (f) => puntos.reduce((t, [x, y]) => t + f(x, y), 0)
  const [sx, sy, sxx, syy, sxy] = [(x) => x, (_, y) => y, (x) => x * x, (_, y) => y * y, (x, y) => x * y].map(suma)
  const mx = sx / n,
    my = sy / n
  const cxx = sxx / n - mx * mx,
    cyy = syy / n - my * my,
    cxy = sxy / n - mx * my
  const theta = 0.5 * Math.atan2(2 * cxy, cxx - cyy)
  const dx = Math.cos(theta),
    dy = Math.sin(theta)
  const [vx, vy] = dy < 0 ? [-dx, -dy] : [dx, dy]
  return (-Math.atan2(vx, vy) * 180) / Math.PI
}
for (const [n, m] of ordenadas.entries()) {
  const { id } = listaMariposas[n]
  const k = cajaDe(m.piezas)
  cajas[id] = k
  const cuerpo = m.piezas.filter((p) => !esAmarillo(p))
  const alas = m.piezas.filter(esAmarillo)
  const ref = cuerpo.length > 0 ? cuerpo : m.piezas
  const px = ((Math.min(...ref.map((p) => p.x0)) + Math.max(...ref.map((p) => p.x1))) / 2).toFixed(2)
  const py = ((Math.min(...ref.map((p) => p.y0)) + Math.max(...ref.map((p) => p.y1))) / 2).toFixed(2)
  // Las alas se pliegan sobre el eje del cuerpo (no sobre la vertical): el cuerpo nunca se despega.
  const alfa = await anguloDelCuerpo(cuerpo, k)
  const a = alfa.toFixed(2)
  const deFrente =
    cuerpo.length > 0 && Math.abs(alfa) < 40 && (await equilibrioDeAlas(alas, k, Number(px), Number(py), alfa)) > 0.45
  const retraso = (-(n * 0.37) % 1).toFixed(2)
  // De frente, cada ala gira como bisagra sobre el cuerpo (se estrecha solo en perpendicular a él) y la de detrás
  // se oscurece; de perfil las alas ya están juntas y solo cambia un poco su apertura.
  const { total, pasos } = aleteo(n, deFrente ? 0.3 : 0.8)
  const bisagra = (x) => `transform:rotate(${a}deg) scaleX(${x}) rotate(${-alfa.toFixed(2)}deg)`
  const sombra = (x) => `${bisagra(x)};filter:brightness(${(1 - 0.22 * (1 - x)).toFixed(2)})`
  const css =
    `.ala{transform-box:view-box;transform-origin:${px}px ${py}px;animation:aleteo ${total}s cubic-bezier(.45,0,.55,1) ${retraso}s infinite}` +
    `.ala-derecha{animation-name:aleteo-detras}@keyframes aleteo{${pasos(bisagra)}}@keyframes aleteo-detras{${pasos(deFrente ? sombra : bisagra)}}` +
    `@media (prefers-reduced-motion:reduce){.ala{animation:none}}`
  const recorte = (lado) =>
    `<clipPath id="${lado}"><rect x="${lado === "izq" ? Number(px) - 400 : px}" y="${Number(py) - 400}" width="400" height="800" transform="rotate(${a} ${px} ${py})"/></clipPath>`
  const alasSvg = deFrente
    ? `<g class="ala ala-izquierda" clip-path="url(#izq)">${caminos(alas)}</g>\n<g class="ala ala-derecha" clip-path="url(#der)">${caminos(alas)}</g>`
    : `<g class="ala">${caminos(alas)}</g>`
  writeFileSync(
    `${SERVIR}/capas/${id}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${k.x} ${k.y} ${k.w} ${k.h}" width="${k.w}" height="${k.h}">` +
      `<defs><style>${estilos}${css}</style>${deFrente ? recorte("izq") + recorte("der") : ""}</defs>\n` +
      `<g id="${id}" data-pivote="${px} ${py}">\n${alasSvg}\n<g class="cuerpo">${caminos(cuerpo)}</g>\n</g>\n</svg>\n`,
  )
}
writeFileSync(`${SERVIR}/capas/cajas.json`, JSON.stringify(cajas, null, 2) + "\n")

// Comprobación: la pieza nueva frente a la composición original en la misma caja.
const enCaja = (s) =>
  s.replace(
    /<svg[^>]*>/,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vista}" width="${caja.w}" height="${caja.h}">`,
  )
const pixeles = (s) =>
  sharp(Buffer.from(enCaja(s)))
    .flatten({ background: "#ffffff" })
    .raw()
    .toBuffer()
const [a, b] = await Promise.all([pixeles(readFileSync(ORIGINAL, "utf8")), pixeles(readFileSync(SALIDA, "utf8"))])
let distintos = 0
for (let k = 0; k < a.length; k += 3) {
  if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 48) distintos++
}
const kb = (f) => Math.round(readFileSync(f).length / 1024)
const sinSeparar = listaMariposas.filter((m) => !m.alasSeparadas).map((m) => m.id)
console.log(
  `viewBox ${vista}; garabatos ${ilustracion["garabatos-fondo"].length}, torito ${ilustracion.torito.length}, perro ${ilustracion.perro.length}; ` +
    `${listaMariposas.length} mariposas (alas sin separar: ${sinSeparar.join(", ") || "ninguna"}); ` +
    `marca ${BANDAS.map(([id]) => `${id} ${marca.get(id).length}`).join(", ")}; ` +
    `píxeles distintos ${((100 * distintos) / (a.length / 3)).toFixed(2)} %; fuente ${kb(SALIDA)} KB; ` +
    `servido: escena ${kb(`${SERVIR}/capas/escena.svg`)} KB, garabatos ${kb(`${SERVIR}/capas/garabatos.svg`)} KB`,
)
