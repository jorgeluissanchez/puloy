const formatoNoche = new Intl.DateTimeFormat("es-CO", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
})
const formatoFecha = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

/** Fechas `YYYY-MM-DD` (columnas date): se formatean en UTC para no correrse un día. */
export const formatearNoche = (fecha: string) => formatoNoche.format(new Date(`${fecha}T00:00:00Z`))
export const formatearFecha = (fecha: string) => formatoFecha.format(new Date(`${fecha}T00:00:00Z`))

const formatoMomento = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Bogota",
})

/** Instantes (`timestamptz`): en hora de Barranquilla, donde se califica. */
export const formatearMomento = (instante: string) => formatoMomento.format(new Date(instante))

const mesCorto = (fecha: string) =>
  new Intl.DateTimeFormat("es-CO", { month: "short", timeZone: "UTC" })
    .format(new Date(`${fecha}T00:00:00Z`))
    .replace(".", "")
const dia = (fecha: string) => Number(fecha.slice(8, 10))

/** Rango corto sin año: «5–6 feb», «31 ene – 2 feb» o «5 feb». */
export function formatearRangoCorto(inicio: string, fin: string) {
  if (inicio === fin) return `${dia(inicio)} ${mesCorto(inicio)}`
  if (inicio.slice(0, 7) === fin.slice(0, 7)) return `${dia(inicio)}–${dia(fin)} ${mesCorto(fin)}`
  return `${dia(inicio)} ${mesCorto(inicio)} – ${dia(fin)} ${mesCorto(fin)}`
}
