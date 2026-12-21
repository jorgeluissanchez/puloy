import { z } from "zod"
import { ruta, type ClienteDeRuta, type RutaApi } from "@/platform/api/enrutador"
import { fichasDeJurados } from "../model/ficha-jurado"
import { esquemaJurado } from "../model/jurado"
import { ErrorApi } from "@/platform/api/errores"
import { crearJuradoCon, eliminarJuradoCon, nuevaContrasenaCon } from "./cuentas"
import { aJurado, perfilSchema } from "./jurados"

const asignacionSchema = z.object({ juror_id: z.string(), profiles: perfilSchema })
const grupoSchema = z.object({ id: z.string(), performance_order: z.number(), disqualified_at: z.string().nullable() })
const calificacionSchema = z.object({ juror_id: z.string(), group_id: z.string(), annulled_at: z.string().nullable() })

async function avanceDelEvento(supabase: ClienteDeRuta, eventoId: string) {
  const grupos = await supabase.from("groups").select("id,performance_order,disqualified_at").eq("event_id", eventoId)
  if (grupos.error) throw grupos.error
  const agrupaciones = grupoSchema
    .array()
    .parse(grupos.data)
    .map((g) => ({ id: g.id, orden: g.performance_order, descalificada: g.disqualified_at !== null }))
  if (agrupaciones.length === 0) return { agrupaciones, calificaciones: [] }
  const scores = await supabase
    .from("scores")
    .select("juror_id,group_id,annulled_at")
    .in(
      "group_id",
      agrupaciones.map((g) => g.id),
    )
  if (scores.error) throw scores.error
  const calificaciones = calificacionSchema
    .array()
    .parse(scores.data)
    .map((c) => ({ juradoId: c.juror_id, grupoId: c.group_id, anulada: c.annulled_at !== null }))
  return { agrupaciones, calificaciones }
}

async function fichas(supabase: ClienteDeRuta) {
  const [perfiles, eventos, asignaciones, grupos, calificaciones] = await Promise.all([
    supabase.from("profiles").select("id,username,full_name").eq("role", "juror").order("full_name"),
    supabase.from("events").select("id,name"),
    supabase.from("event_jurors").select("juror_id,event_id"),
    supabase.from("groups").select("id,event_id,disqualified_at"),
    supabase.from("scores").select("juror_id,group_id,annulled_at,submitted_at"),
  ])
  for (const r of [perfiles, eventos, asignaciones, grupos, calificaciones]) if (r.error) throw r.error
  return fichasDeJurados({
    jurados: perfilSchema.array().parse(perfiles.data).map(aJurado),
    eventos: z
      .array(z.object({ id: z.string(), name: z.string() }))
      .parse(eventos.data)
      .map((e) => ({ id: e.id, nombre: e.name })),
    asignaciones: z
      .array(z.object({ juror_id: z.string(), event_id: z.string() }))
      .parse(asignaciones.data)
      .map((a) => ({ juradoId: a.juror_id, eventoId: a.event_id })),
    agrupaciones: z
      .array(z.object({ id: z.string(), event_id: z.string(), disqualified_at: z.string().nullable() }))
      .parse(grupos.data)
      .map((g) => ({ id: g.id, eventoId: g.event_id, descalificada: g.disqualified_at !== null })),
    calificaciones: z
      .array(calificacionSchema.extend({ submitted_at: z.string() }))
      .parse(calificaciones.data)
      .map((c) => ({
        juradoId: c.juror_id,
        grupoId: c.group_id,
        anulada: c.annulled_at !== null,
        enviadaEl: c.submitted_at,
      })),
  })
}

/** Jurados: cuentas (Auth con clave secreta, solo admin) y asignación a eventos (RLS: solo admin escribe). */
export const rutasJurados: RutaApi[] = [
  ruta("GET", "/jurados", async ({ supabase, requerir }) => {
    await requerir("admin")
    const { data, error } = await supabase
      .from("profiles")
      .select("id,username,full_name")
      .eq("role", "juror")
      .order("full_name")
    if (error) throw error
    return perfilSchema.array().parse(data).map(aJurado)
  }),

  ruta("GET", "/jurados/fichas", async ({ supabase, requerir }) => {
    await requerir("admin")
    return fichas(supabase)
  }),

  ruta("POST", "/jurados", async ({ supabase, servicio, requerir, cuerpo }) => {
    await requerir("admin")
    return crearJuradoCon({ sesion: supabase, servicio: servicio() }, await cuerpo(esquemaJurado))
  }),

  ruta("POST", "/jurados/:id/contrasena", async ({ supabase, servicio, requerir, param }) => {
    await requerir("admin")
    return nuevaContrasenaCon({ sesion: supabase, servicio: servicio() }, param("id"))
  }),

  ruta("DELETE", "/jurados/:id", async ({ supabase, servicio, requerir, param }) => {
    await requerir("admin")
    const r = await eliminarJuradoCon({ sesion: supabase, servicio: servicio() }, param("id"))
    if (!r.ok) throw new ErrorApi(r.estado, "jurado_no_eliminable", r.error)
  }),

  ruta("GET", "/eventos/:id/jurados", async ({ supabase, requerir, param }) => {
    await requerir("admin")
    const { data, error } = await supabase
      .from("event_jurors")
      .select("juror_id,profiles(id,username,full_name)")
      .eq("event_id", param("id"))
    if (error) throw error
    return asignacionSchema
      .array()
      .parse(data)
      .map((a) => aJurado(a.profiles))
      .toSorted((a, b) => a.nombre.localeCompare(b.nombre, "es"))
  }),

  ruta("POST", "/eventos/:id/jurados", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("admin")
    const { juradoId } = await cuerpo(z.object({ juradoId: z.string().min(1) }))
    const { error } = await supabase.from("event_jurors").insert({ event_id: param("id"), juror_id: juradoId })
    if (error) throw error
  }),

  ruta("DELETE", "/eventos/:id/jurados/:juradoId", async ({ supabase, requerir, param }) => {
    await requerir("admin")
    const { error } = await supabase
      .from("event_jurors")
      .delete()
      .eq("event_id", param("id"))
      .eq("juror_id", param("juradoId"))
    if (error) throw error
  }),

  /** Agrupaciones y calificaciones del evento: lo justo para el collar de avance de cada jurado. */
  ruta("GET", "/eventos/:id/jurados/avance", async ({ supabase, requerir, param }) => {
    await requerir("admin")
    return avanceDelEvento(supabase, param("id"))
  }),
]
