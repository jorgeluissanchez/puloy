import { queryOptions } from "@tanstack/react-query"
import { z } from "zod"
import type { ClienteSupabase } from "@/platform/supabase"
import { RAIZ_EVALUACION } from "../../shared/api/keys"
import { calcularAvance } from "../../shared/model/avance"
import type { EventoDelJurado } from "../model/evento"

const filaSchema = z.object({
  id: z.string(),
  name: z.string(),
  starts_on: z.string(),
  ends_on: z.string(),
  venue: z.string(),
  scoring_enabled: z.boolean(),
  ranking_published: z.boolean(),
  groups: z.array(z.object({ id: z.string(), disqualified_at: z.string().nullable() })),
})

export const misEventosKeys = { lista: () => [...RAIZ_EVALUACION, "mis-eventos"] as const }

/** RLS: el jurado solo ve los eventos a los que está asignado y sus propias calificaciones. */
export const misEventosQuery = (cliente: ClienteSupabase) =>
  queryOptions({
    queryKey: misEventosKeys.lista(),
    queryFn: async (): Promise<EventoDelJurado[]> => {
      const [eventos, vigentes] = await Promise.all([
        cliente
          .from("events")
          .select("id,name,starts_on,ends_on,venue,scoring_enabled,ranking_published,groups(id,disqualified_at)")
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
      return filaSchema
        .array()
        .parse(eventos.data)
        .map((e) => ({
          id: e.id,
          nombre: e.name,
          inicio: e.starts_on,
          fin: e.ends_on,
          lugar: e.venue,
          calificacionHabilitada: e.scoring_enabled,
          rankingPublicado: e.ranking_published,
          avance: calcularAvance(
            e.groups.map((g) => ({ id: g.id, descalificada: g.disqualified_at !== null })),
            conVigente,
          ),
        }))
    },
  })
