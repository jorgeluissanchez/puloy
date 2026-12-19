/** Lógica pura del SelectorFecha: fechas ISO AAAA-MM-DD, sin zona horaria. */

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
]
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
export const DIAS_CORTOS = ["lu", "ma", "mi", "ju", "vi", "sá", "do"] as const

const dos = (n: number) => String(n).padStart(2, "0")
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`)
const aIso = (d: Date) => `${d.getUTCFullYear()}-${dos(d.getUTCMonth() + 1)}-${dos(d.getUTCDate())}`

export const esIso = (v: string | null | undefined): v is string =>
  !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && aIso(utc(v)) === v

/** Pone las barras mientras se escribe: «05022» → «05/02/2». */
export function enmascarar(texto: string): string {
  const d = texto.replace(/\D/g, "").slice(0, 8)
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/")
}

/** «05/02/2027» → «2027-02-05»; null si está incompleta o no existe (31/02). */
export function parsearMascara(texto: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto)
  if (!m) return null
  const iso = `${m[3]}-${m[2]}-${m[1]}`
  return esIso(iso) ? iso : null
}

export const aMascara = (iso: string) => (esIso(iso) ? `${iso.slice(8)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "")

export function sumarDias(iso: string, n: number): string {
  const d = utc(iso)
  d.setUTCDate(d.getUTCDate() + n)
  return aIso(d)
}

/** Mismo día en otro mes, recortado al último día si no existe (31 ene + 1 mes → 28 feb). */
export function sumarMeses(iso: string, n: number): string {
  const [a, m, d] = iso.split("-").map(Number) as [number, number, number]
  const destino = new Date(Date.UTC(a, m - 1 + n, 1))
  const ultimo = new Date(Date.UTC(destino.getUTCFullYear(), destino.getUTCMonth() + 1, 0)).getUTCDate()
  destino.setUTCDate(Math.min(d, ultimo))
  return aIso(destino)
}

/** Lunes de la semana del día. */
export const inicioSemana = (iso: string) => sumarDias(iso, -((utc(iso).getUTCDay() + 6) % 7))
export const finSemana = (iso: string) => sumarDias(inicioSemana(iso), 6)

/** 6 semanas × 7 días que cubren el mes de `iso`, empezando en lunes. */
export function semanasDelMes(iso: string): string[][] {
  const primero = `${iso.slice(0, 7)}-01`
  let dia = inicioSemana(primero)
  return Array.from({ length: 6 }, () =>
    Array.from({ length: 7 }, () => {
      const actual = dia
      dia = sumarDias(dia, 1)
      return actual
    }),
  )
}

export const mismoMes = (a: string, b: string) => a.slice(0, 7) === b.slice(0, 7)
export const tituloMes = (iso: string) => `${MESES[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`

/** «viernes, 5 de febrero de 2027». */
export function etiquetaDia(iso: string): string {
  const d = utc(iso)
  return `${DIAS[d.getUTCDay()]}, ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`
}

export const fueraDeLimites = (iso: string, min?: string | null, max?: string | null) =>
  (esIso(min) && iso < min) || (esIso(max) && iso > max)

/** Dónde cae el día dentro de un rango ya elegido, para dibujar la franja. */
export function posicionEnRango(
  iso: string,
  inicio?: string | null,
  fin?: string | null,
): "fuera" | "inicio" | "medio" | "fin" {
  if (!esIso(inicio) || !esIso(fin) || fin < inicio) return "fuera"
  if (iso === inicio) return "inicio"
  if (iso === fin) return "fin"
  return iso > inicio && iso < fin ? "medio" : "fuera"
}

/** Movimiento de foco de la rejilla WAI-ARIA; null si la tecla no es de navegación. */
export function moverFoco(iso: string, tecla: string, shift = false): string | null {
  switch (tecla) {
    case "ArrowLeft":
      return sumarDias(iso, -1)
    case "ArrowRight":
      return sumarDias(iso, 1)
    case "ArrowUp":
      return sumarDias(iso, -7)
    case "ArrowDown":
      return sumarDias(iso, 7)
    case "Home":
      return inicioSemana(iso)
    case "End":
      return finSemana(iso)
    case "PageUp":
      return sumarMeses(iso, shift ? -12 : -1)
    case "PageDown":
      return sumarMeses(iso, shift ? 12 : 1)
    default:
      return null
  }
}
