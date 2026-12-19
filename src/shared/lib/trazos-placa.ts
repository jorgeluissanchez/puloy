/** Generador determinista de siluetas y tramas de rotulador (viewBox 100 × 100). Puro: misma semilla, mismo dibujo. */

export type EstiloTrama = "zigzag" | "rizos" | "ondas" | "cruces" | "diagonales"

/** mulberry32 sembrado con un hash del texto: estable entre servidor y cliente. */
export function prng(semilla: string) {
  let h = 1779033703
  for (const c of semilla) h = Math.imul(h ^ c.charCodeAt(0), 3432918353) >>> 0
  let a = h
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const f = (n: number) => n.toFixed(1)

export interface Placa {
  silueta: string
  /** Lo que la onda entra en cada lado, en % del viewBox: el contenido se aparta eso más un margen. */
  seguro: { arriba: number; derecha: number; abajo: number; izquierda: number }
  inclinacion: number
  grosor: number
}

// Las T reflejan el control anterior: ese punto reflejado también marca hasta dónde entra la onda.
const reflejo = (fin: number, control: number) => 2 * fin - control
const lim = (n: number) => Math.min(100, Math.max(0, n))

/**
 * El borde ondulado de rotulador de siempre, con variantes: amplitud y fase de las ondas, qué lado se curva más,
 * una leve inclinación (−2° a 2°) y el grosor de la tinta.
 */
export function generarPlaca(semilla: string, amplitud = 1): Placa {
  const r = prng(semilla)
  const base = (1.6 + r() * 1.8) * amplitud
  const masCurvo = Math.floor(r() * 4)
  const amp = [0, 1, 2, 3].map((lado) => base * (lado === masCurvo ? 1.8 : 0.6 + r() * 0.8))
  const fase = r() * 10 - 5
  const j = (lado: number, signo: number) => signo * (amp[lado] ?? base) * (0.6 + r() * 0.8)
  const x0 = 4 + r() * 1.5
  const y0 = 4 + r() * 3
  const arriba = [y0, lim(3 + j(0, -1)), lim(4 + j(0, 1)), lim(3 + j(0, 1))]
  const derecha = [lim(98 + j(1, 1)), lim(98 + j(1, -1)), lim(97 + j(1, 1))]
  const abajo = [lim(98 + j(2, 1)), lim(97 + j(2, -1)), lim(97 + j(2, 1))]
  const izquierda = [x0, lim(2 + j(3, -1)), lim(2 + j(3, 1))]
  const silueta = [
    `M${f(x0)} ${f(y0)}`,
    `Q${f(30 + fase)} ${f(arriba[1]!)} ${f(60 + fase)} ${f(arriba[2]!)}`,
    `T97 ${f(arriba[3]!)}`,
    `Q${f(derecha[0]!)} ${f(30 - fase)} ${f(derecha[1]!)} ${f(60 - fase)}`,
    `T${f(derecha[2]!)} 96`,
    `Q${f(70 + fase)} ${f(abajo[0]!)} ${f(40 + fase)} ${f(abajo[1]!)}`,
    `T3 ${f(abajo[2]!)}`,
    `Q${f(izquierda[1]!)} ${f(70 - fase)} ${f(izquierda[2]!)} ${f(40 - fase)}`,
    `T${f(x0)} ${f(y0)} Z`,
  ].join(" ")
  const seguro = {
    arriba: Math.max(...arriba, reflejo(arriba[2]!, arriba[1]!), 4),
    derecha: 100 - Math.min(...derecha, reflejo(derecha[1]!, derecha[0]!), 96),
    abajo: 100 - Math.min(...abajo, reflejo(abajo[1]!, abajo[0]!), 96),
    izquierda: Math.max(...izquierda, reflejo(izquierda[2]!, izquierda[1]!), 3),
  }
  return {
    silueta,
    seguro,
    inclinacion: Math.round((r() * 4 - 2) * 10) / 10,
    grosor: Math.round((2.6 + r() * 1.8) * 10) / 10,
  }
}

/** Trama de rotulador dentro de la banda `[y0, y1]` (lejos del texto), con el estilo de la categoría. */
export function generarTrama(semilla: string, estilo: EstiloTrama, y0 = 4, y1 = 24): string {
  const r = prng(`${semilla}:trama`)
  const alto = y1 - y0
  const partes: string[] = []
  const n = 3 + Math.floor(r() * 4)
  for (let i = 0; i < n; i++) {
    const x = 30 + r() * 30
    const y = y0 + r() * alto
    const s = 4 + r() * 6
    switch (estilo) {
      case "zigzag": {
        let d = `M${f(x)} ${f(y)}`
        for (let k = 1; k <= 4; k++)
          d += ` L${f(x + k * s * 0.5)} ${f(Math.min(y1, Math.max(y0, y + (k % 2 ? -s : s) * 0.5)))}`
        partes.push(d)
        break
      }
      case "rizos":
        partes.push(
          `M${f(x)} ${f(y)} c${f(s * 0.5)} ${f(-s * 0.6)} ${f(s)} ${f(s * 0.2)} ${f(s * 0.3)} ${f(s * 0.4)} s${f(-s * 0.5)} ${f(-s * 0.6)} ${f(s * 0.2)} ${f(-s * 0.5)}`,
        )
        break
      case "ondas":
        partes.push(`M${f(x * 0.3)} ${f(y)} q${f(s)} ${f(-s * 0.5)} ${f(s * 2)} 0 t${f(s * 2)} 0 t${f(s * 2)} 0`)
        break
      case "cruces":
        partes.push(
          `M${f(x - s * 0.3)} ${f(y - s * 0.3)} l${f(s * 0.6)} ${f(s * 0.6)} M${f(x + s * 0.3)} ${f(y - s * 0.3)} l${f(-s * 0.6)} ${f(s * 0.6)}`,
        )
        break
      case "diagonales":
        partes.push(`M${f(x)} ${f(Math.min(y1, y + s * 0.5))} l${f(s * 0.6)} ${f(-s)}`)
        break
    }
  }
  return partes.join(" ")
}
