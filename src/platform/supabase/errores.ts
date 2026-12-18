/** Códigos que lanzan las funciones de la base (`raise exception '<código>'`). */
export const mensajesPorCodigo = {
  scoring_disabled: "La calificación de este evento está cerrada.",
  group_disqualified: "Esta agrupación fue descalificada.",
  already_scored: "Ya enviaste una calificación para esta agrupación.",
  invalid_values: "Las notas deben ser números enteros de 0 a 9 para los 5 criterios.",
  penalty_reason_required: "Escribe el motivo de la penalización.",
  not_assigned: "No estás asignado como jurado de este evento.",
  not_allowed: "No tienes permiso para esta acción.",
  annulment_reason_required: "Escribe el motivo de la anulación.",
  score_not_active: "Esa calificación ya fue anulada.",
  ranking_not_published: "El ranking aún no está publicado.",
  juror_has_scores: "No se puede quitar: el jurado ya calificó en este evento.",
  not_a_juror: "La cuenta elegida no es de jurado.",
  group_category_locked: "No se puede cambiar la categoría: la agrupación ya tiene calificaciones.",
  group_event_immutable: "Una agrupación no puede cambiar de evento.",
} as const

export type CodigoError = keyof typeof mensajesPorCodigo

const GENERICO = "No se pudo completar la acción. Inténtalo de nuevo."

const esCodigo = (valor: string): valor is CodigoError => valor in mensajesPorCodigo

export function mensajeDeError(error: unknown): string {
  const mensaje = error && typeof error === "object" && "message" in error ? String(error.message) : ""
  return esCodigo(mensaje) ? mensajesPorCodigo[mensaje] : GENERICO
}
