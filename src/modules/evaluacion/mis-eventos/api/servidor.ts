import { z } from "zod"
import type { ClienteDeRuta } from "@/platform/api/enrutador"
import { firmarRutas } from "@/platform/archivos/servidor"
import { calcularAvance } from "../../shared/model/avance"
import type { EventoDelJurado } from "../model/evento"

const filaSchema = z.object({
  id: z.string(),
  name: z.string(),
  starts_on: z.string(),
  ends_on: z.string(),
  venue: z.string(),
  image_path: z.string().nullable(),
  scoring_enabled: z.boolean(),
  ranking_published: z.boolean(),
  groups: z.array(z.object({ id: z.string(), disqualified_at: z.string().nullable() })),
})

/** RLS: el jurado solo ve los eventos a los que está asignado y sus propias calificaciones. */
export async function leerMisEventos(cliente: ClienteDeRuta): Promise<EventoDelJurado[]> {
  const [eventos, vigentes] = await Promise.all([
    cliente
      .from("events")
      .select("id,name,starts_on,ends_on,venue,image_path,scoring_enabled,ranking_published,groups(id,disqualified_at)")
      .order("starts_on", { ascending: false }),
    cliente.from("scores").select("group_id").is("annulled_at", null),
  ])
  if (eventos.error) throw eventos.error
  if (vigentes.error) throw vigentes.error
  const conVigente = new Set(
    z
      .array(z.object({ group_id: z.string() }))
      .parse(vigentes.data)
      .map((s) => s.group_id),
  )
  const filas = filaSchema.array().parse(eventos.data)
  const urls = await firmarRutas(
    cliente,
    filas.map((e) => e.image_path),
  )
  return filas.map((e) => ({
    id: e.id,
    nombre: e.name,
    inicio: e.starts_on,
    fin: e.ends_on,
    lugar: e.venue,
    imagenUrl: e.image_path ? (urls.get(e.image_path) ?? null) : null,
    calificacionHabilitada: e.scoring_enabled,
    rankingPublicado: e.ranking_published,
    avance: calcularAvance(
      e.groups.map((g) => ({ id: g.id, descalificada: g.disqualified_at !== null })),
      conVigente,
    ),
  }))
}
