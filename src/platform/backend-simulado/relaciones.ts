import type { NombreTabla } from "./tipos"

interface Relacion {
  destino: NombreTabla
  local: string
  remota: string
  tipo: "uno" | "muchos"
}

const uno = (destino: NombreTabla, local: string, remota = "id"): Relacion => ({ destino, local, remota, tipo: "uno" })
const muchos = (destino: NombreTabla, remota: string, local = "id"): Relacion => ({
  destino,
  local,
  remota,
  tipo: "muchos",
})

/** Pares con dos FK entre sí: PostgREST exige la pista `tabla!fk(...)` o responde PGRST201. */
export const RELACIONES_AMBIGUAS = new Set([
  "groups→categories",
  "categories→groups",
  "scores→profiles",
  "profiles→scores",
])

/** Claves foráneas del esquema, como las ve PostgREST para los embebidos. */
export const relaciones: Partial<Record<NombreTabla, Partial<Record<NombreTabla, Relacion>>>> = {
  events: {
    categories: muchos("categories", "event_id"),
    groups: muchos("groups", "event_id"),
    event_jurors: muchos("event_jurors", "event_id"),
  },
  categories: { events: uno("events", "event_id"), groups: muchos("groups", "category_id") },
  groups: {
    categories: uno("categories", "category_id"),
    events: uno("events", "event_id"),
    group_contacts: uno("group_contacts", "id", "group_id"),
    scores: muchos("scores", "group_id"),
  },
  event_jurors: { profiles: uno("profiles", "juror_id"), events: uno("events", "event_id") },
  scores: {
    score_items: muchos("score_items", "score_id"),
    groups: uno("groups", "group_id"),
    profiles: uno("profiles", "juror_id"),
  },
  score_items: { criteria: uno("criteria", "criterion_id") },
}
