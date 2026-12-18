export type EstadoAgrupacion = "pendiente" | "enviada" | "anulada" | "descalificada"

interface Entrada {
  descalificada: boolean
  calificaciones: ReadonlyArray<{ anulada: boolean }>
}

/** Estado de una agrupación vista por UN jurado. */
export function estadoDeAgrupacion({ descalificada, calificaciones }: Entrada): EstadoAgrupacion {
  if (descalificada) return "descalificada"
  if (calificaciones.some((c) => !c.anulada)) return "enviada"
  if (calificaciones.length > 0) return "anulada"
  return "pendiente"
}

const etiquetas: Record<EstadoAgrupacion, string> = {
  pendiente: "Pendiente",
  enviada: "Enviada",
  anulada: "Anulada",
  descalificada: "Descalificada",
}

export const etiquetaDeEstado = (estado: EstadoAgrupacion) => etiquetas[estado]
