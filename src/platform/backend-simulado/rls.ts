import type { Actor, Datos, Fila, NombreTabla } from "./tipos"

const asignado = (datos: Datos, jurorId: string, eventId: string) =>
  datos.event_jurors.some((a) => a.juror_id === jurorId && a.event_id === eventId)

/** Réplica de las políticas SELECT de la migración. */
export function puedeLeer<T extends NombreTabla>(tabla: T, fila: Fila<T>, actor: Actor, datos: Datos): boolean {
  if (actor.tipo === "servicio") return true
  if (actor.tipo === "anonimo") return false
  const { perfil } = actor
  if (perfil.role === "admin") return true
  const yo = perfil.id
  switch (tabla) {
    case "profiles":
      return (fila as Fila<"profiles">).id === yo
    case "events":
      return asignado(datos, yo, (fila as Fila<"events">).id)
    case "categories":
      return asignado(datos, yo, (fila as Fila<"categories">).event_id)
    case "groups":
      return asignado(datos, yo, (fila as Fila<"groups">).event_id)
    case "event_jurors":
      return (fila as Fila<"event_jurors">).juror_id === yo
    case "criteria":
      return true
    case "scores":
      return (fila as Fila<"scores">).juror_id === yo
    case "score_items": {
      const item = fila as Fila<"score_items">
      return datos.scores.some((s) => s.id === item.score_id && s.juror_id === yo)
    }
    default:
      return false
  }
}

const ESCRIBIBLES_POR_ADMIN = new Set<NombreTabla>(["events", "categories", "groups", "group_contacts", "event_jurors"])

/** Políticas INSERT/UPDATE/DELETE: solo el admin y solo en tablas de configuración. Scores van por RPC. */
export function puedeEscribir(tabla: NombreTabla, actor: Actor): boolean {
  if (actor.tipo === "servicio") return true
  return actor.tipo === "perfil" && actor.perfil.role === "admin" && ESCRIBIBLES_POR_ADMIN.has(tabla)
}
