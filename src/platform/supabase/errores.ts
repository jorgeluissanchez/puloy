/** Códigos que lanzan las funciones y triggers de la base (`raise exception '<código>'`): qué pasó y cómo seguir. */
export const mensajesPorCodigo = {
  scoring_disabled: "La calificación de este evento está cerrada. Si crees que es un error, avisa a la administración.",
  group_disqualified:
    "Esta agrupación fue descalificada y ya no se califica. Vuelve al evento y sigue con la siguiente.",
  already_scored:
    "Ya enviaste una calificación para esta agrupación. Para cambiarla, pide a la administración que la anule.",
  invalid_values: "Las notas deben ser números enteros de 0 a 9 para los 5 criterios.",
  penalty_reason_required: "Escribe el motivo de la penalización.",
  not_assigned: "No estás asignado como jurado de este evento. Pide a la administración que te asigne.",
  not_allowed: "No tienes permiso para esta acción. Si la necesitas, pídela a la administración.",
  annulment_reason_required: "Escribe el motivo de la anulación.",
  score_not_active: "Esa calificación ya fue anulada. Recarga la página para ver el estado actual.",
  ranking_not_published: "El ranking aún no está publicado. Aparecerá aquí cuando la administración lo publique.",
  juror_has_scores:
    "No se puede quitar: el jurado ya calificó en este evento. Si una nota está mal, anula esa calificación.",
  not_a_juror: "La cuenta elegida no es de jurado.",
  event_has_scores: "Este evento ya tiene calificaciones; no se puede eliminar.",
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
export type TipoDeError = "red" | "sesion" | "regla" | "desconocido"

const GENERICO = "No se pudo completar la acción. Espera unos segundos y vuelve a intentarlo."
export const MENSAJE_SIN_CONEXION =
  "No hay conexión con el servidor. Lo que escribiste sigue aquí: revisa la señal y toca «Reintentar»."
export const MENSAJE_SESION_VENCIDA =
  "Tu sesión venció. Vuelve a entrar con tu usuario y contraseña; lo que escribiste queda guardado en este equipo."

const esCodigo = (valor: string): valor is CodigoError => valor in mensajesPorCodigo

function campo(error: unknown, nombre: string): string {
  return error && typeof error === "object" && nombre in error ? String((error as Record<string, unknown>)[nombre]) : ""
}

const restriccionDe = (mensaje: string) =>
  Object.keys(mensajesPorRestriccion).find((nombre) => mensaje.includes(`"${nombre}"`))

/** Distingue la causa para ofrecer el siguiente paso: reintentar (red), volver a entrar (sesión) o leer la regla. */
export function tipoDeError(error: unknown): TipoDeError {
  const mensaje = campo(error, "message")
  if (/failed to fetch|fetch failed|networkerror|network request failed|load failed/i.test(mensaje)) return "red"
  const codigo = campo(error, "code")
  if (codigo === "PGRST301" || codigo === "PGRST303" || campo(error, "status") === "401") return "sesion"
  if (/jwt expired|session missing/i.test(mensaje)) return "sesion"
  if (esCodigo(mensaje) || restriccionDe(mensaje)) return "regla"
  return "desconocido"
}

export function mensajeDeError(error: unknown): string {
  const tipo = tipoDeError(error)
  if (tipo === "red") return MENSAJE_SIN_CONEXION
  if (tipo === "sesion") return MENSAJE_SESION_VENCIDA
  const mensaje = campo(error, "message")
  if (esCodigo(mensaje)) return mensajesPorCodigo[mensaje]
  const restriccion = restriccionDe(mensaje)
  return restriccion ? (mensajesPorRestriccion[restriccion] ?? GENERICO) : GENERICO
}
