import { ErrorBase, sinPermisoRls, violacionCheck, violacionFk, violacionUnica } from "./errores"
import type { Datos, Fila, NombreTabla } from "./tipos"

type Generica = Record<string, unknown>

const ahora = () => new Date().toISOString()

function completar(tabla: NombreTabla, fila: Generica): Generica {
  const base: Generica = { ...fila }
  if (tabla !== "group_contacts" && tabla !== "event_jurors" && tabla !== "score_items") base.id ??= crypto.randomUUID()
  if (tabla === "events")
    Object.assign(base, {
      scoring_enabled: false,
      ranking_published: false,
      description: null,
      image_path: null,
      created_at: ahora(),
      updated_at: ahora(),
      ...fila,
    })
  if (tabla === "groups")
    Object.assign(base, {
      members_count: null,
      disqualified_at: null,
      disqualification_reason: null,
      created_at: ahora(),
      ...base,
    })
  if (tabla === "categories") Object.assign(base, { description: null, ...base })
  if (tabla === "event_jurors") base.assigned_at ??= ahora()
  if (tabla === "group_contacts") Object.assign(base, { rep_email: null, rep_phone: null, ...base })
  return base
}

function validarEvento(e: Fila<"events">) {
  if (e.ends_on < e.starts_on) throw violacionCheck("events_dates_check")
  if (e.description !== null && [...e.description].length > 150) throw violacionCheck("events_description_length")
}

function validarAgrupacion(g: Fila<"groups">, datos: Datos) {
  const categoria = datos.categories.find((c) => c.id === g.category_id)
  if (!categoria || categoria.event_id !== g.event_id) throw violacionFk("groups_category_event_fkey")
  if (
    datos.groups.some((o) => o.id !== g.id && o.event_id === g.event_id && o.performance_order === g.performance_order)
  ) {
    throw violacionUnica("groups_event_id_performance_order_key")
  }
  const evento = datos.events.find((e) => e.id === g.event_id)
  if (!evento || g.performance_night < evento.starts_on || g.performance_night > evento.ends_on) {
    throw new ErrorBase("invalid_performance_night")
  }
  if ((g.disqualified_at === null) !== (g.disqualification_reason === null))
    throw violacionCheck("groups_disqualification_check")
}

const tieneCalificaciones = (datos: Datos, grupoId: string) => datos.scores.some((s) => s.group_id === grupoId)

/** Constraints y triggers de la migración, en el mismo orden y con los mismos códigos. */
export function validarInsercion(tabla: NombreTabla, entrada: Generica, datos: Datos): Generica {
  const fila = completar(tabla, entrada)
  if (tabla === "events") validarEvento(fila as Fila<"events">)
  if (tabla === "categories") {
    const c = fila as Fila<"categories">
    if (datos.categories.some((o) => o.event_id === c.event_id && o.name === c.name))
      throw violacionUnica("categories_event_id_name_key")
  }
  if (tabla === "groups") validarAgrupacion(fila as Fila<"groups">, datos)
  if (tabla === "event_jurors") {
    const a = fila as Fila<"event_jurors">
    if (datos.profiles.find((p) => p.id === a.juror_id)?.role !== "juror") throw new ErrorBase("not_a_juror")
    if (datos.event_jurors.some((o) => o.event_id === a.event_id && o.juror_id === a.juror_id))
      throw violacionUnica("event_jurors_pkey")
  }
  return fila
}

export function validarActualizacion(
  tabla: NombreTabla,
  anterior: Generica,
  cambios: Generica,
  datos: Datos,
): Generica {
  const nueva = { ...anterior, ...cambios }
  if (tabla === "events") {
    nueva.updated_at = ahora()
    validarEvento(nueva as Fila<"events">)
  }
  if (tabla === "categories") {
    const c = nueva as Fila<"categories">
    if (datos.categories.some((o) => o.id !== c.id && o.event_id === c.event_id && o.name === c.name))
      throw violacionUnica("categories_event_id_name_key")
  }
  if (tabla === "groups") {
    if (nueva.event_id !== anterior.event_id) throw new ErrorBase("group_event_immutable")
    if (nueva.category_id !== anterior.category_id && tieneCalificaciones(datos, String(anterior.id))) {
      throw new ErrorBase("group_category_locked")
    }
    validarAgrupacion(nueva as Fila<"groups">, datos)
  }
  if (tabla === "scores" || tabla === "score_items" || tabla === "criteria") throw sinPermisoRls()
  return nueva
}

/** `esServicio`: la clave de servicio salta RLS (en events no hay policy de delete), pero no las FK. */
export function validarBorrado(tabla: NombreTabla, fila: Generica, datos: Datos, esServicio = false): void {
  if (tabla === "events") {
    if (!esServicio) throw sinPermisoRls()
    if (datos.categories.some((c) => c.event_id === fila.id)) throw violacionFk("categories_event_id_fkey")
    if (datos.groups.some((g) => g.event_id === fila.id)) throw violacionFk("groups_event_id_fkey")
    if (datos.event_jurors.some((j) => j.event_id === fila.id)) throw violacionFk("event_jurors_event_id_fkey")
    return
  }
  if (tabla === "scores" || tabla === "score_items" || tabla === "criteria") throw sinPermisoRls()
  if (tabla === "categories" && datos.groups.some((g) => g.category_id === fila.id))
    throw violacionFk("groups_category_id_fkey")
  if (tabla === "groups" && tieneCalificaciones(datos, String(fila.id))) throw violacionFk("scores_group_id_fkey")
  if (tabla === "event_jurors") {
    const gruposDelEvento = new Set(datos.groups.filter((g) => g.event_id === fila.event_id).map((g) => g.id))
    if (datos.scores.some((s) => s.juror_id === fila.juror_id && gruposDelEvento.has(s.group_id)))
      throw new ErrorBase("juror_has_scores")
  }
}

/** ON DELETE CASCADE de group_contacts. */
export function enCascada(tabla: NombreTabla, fila: Generica, datos: Datos) {
  if (tabla === "groups") datos.group_contacts = datos.group_contacts.filter((c) => c.group_id !== fila.id)
}

export const clavePrimaria: Partial<Record<NombreTabla, string[]>> = {
  group_contacts: ["group_id"],
  event_jurors: ["event_id", "juror_id"],
  score_items: ["score_id", "criterion_id"],
}
