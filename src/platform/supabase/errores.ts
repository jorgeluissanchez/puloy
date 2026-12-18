/** Códigos que lanzan las funciones y triggers de la base (`raise exception '<código>'`). */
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
  invalid_performance_night: "La noche de presentación debe estar entre las fechas del evento.",
} as const

/** Restricciones de Postgres (23505, 23503, 23514): se reconocen por su nombre dentro del mensaje. */
const mensajesPorRestriccion: Record<string, string> = {
  categories_event_id_name_key: "Ya existe una categoría con ese nombre en el evento.",
  groups_event_id_performance_order_key: "Ya hay una agrupación con ese orden de salida en el evento.",
  groups_category_id_fkey: "No se puede borrar la categoría: tiene agrupaciones.",
  groups_category_event_fkey: "La categoría debe ser del mismo evento.",
  scores_group_id_fkey: "No se puede borrar: la agrupación ya tiene calificaciones.",
  events_dates_check: "La fecha de fin no puede ser anterior a la de inicio.",
  groups_disqualification_check: "La descalificación necesita fecha y motivo.",
  event_jurors_pkey: "Ese jurado ya está asignado al evento.",
  profiles_username_key: "Ese usuario ya existe.",
}

export type CodigoError = keyof typeof mensajesPorCodigo

const GENERICO = "No se pudo completar la acción. Inténtalo de nuevo."

const esCodigo = (valor: string): valor is CodigoError => valor in mensajesPorCodigo

export function mensajeDeError(error: unknown): string {
  const mensaje = error && typeof error === "object" && "message" in error ? String(error.message) : ""
  if (esCodigo(mensaje)) return mensajesPorCodigo[mensaje]
  const restriccion = Object.keys(mensajesPorRestriccion).find((nombre) => mensaje.includes(`"${nombre}"`))
  return restriccion ? (mensajesPorRestriccion[restriccion] ?? GENERICO) : GENERICO
}
