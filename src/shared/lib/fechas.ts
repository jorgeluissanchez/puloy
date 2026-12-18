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
