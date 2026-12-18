import { queryOptions } from "@tanstack/react-query"
import { z } from "zod"
import type { ClienteSupabase } from "@/platform/supabase"
import { RAIZ_EVALUACION } from "../../shared/api/keys"
import { calcularAvance, type Avance } from "../../shared/model/avance"
import { estadoDeAgrupacion } from "../../shared/model/estado"
import type { AgrupacionDelJurado } from "../model/orden"

const eventoSchema = z.object({
  id: z.string(),
  name: z.string(),
  scoring_enabled: z.boolean(),
  ranking_published: z.boolean(),
})
const grupoSchema = z.object({
  id: z.string(),
  name: z.string(),
  performance_order: z.number(),
  performance_night: z.string(),
  disqualified_at: z.string().nullable(),
  category: z.object({ id: z.string(), name: z.string(), sort_order: z.number() }),
})
const calificacionSchema = z.object({ group_id: z.string(), annulled_at: z.string().nullable() })

export interface EventoParaCalificar {
  id: string
  nombre: string
  calificacionHabilitada: boolean
  rankingPublicado: boolean
  agrupaciones: AgrupacionDelJurado[]
  avance: Avance
}

export const agrupacionesKeys = { evento: (id: string) => [...RAIZ_EVALUACION, "evento", id] as const }

export const eventoParaCalificarQuery = (cliente: ClienteSupabase, eventoId: string) =>
  queryOptions({
    queryKey: agrupacionesKeys.evento(eventoId),
    queryFn: async (): Promise<EventoParaCalificar> => {
      const [evento, grupos, calificaciones] = await Promise.all([
        cliente.from("events").select("id,name,scoring_enabled,ranking_published").eq("id", eventoId).single(),
        cliente
          .from("groups")
          .select("id,name,performance_order,performance_night,disqualified_at,category:categories(id,name,sort_order)")
          .eq("event_id", eventoId),
        cliente.from("scores").select("group_id,annulled_at"),
      ])
      if (evento.error) throw evento.error
      if (grupos.error) throw grupos.error
      if (calificaciones.error) throw calificaciones.error
      const e = eventoSchema.parse(evento.data)
      const mias = calificacionSchema
        .array()
        .parse(calificaciones.data)
        .map((c) => ({ ...c, anulada: c.annulled_at !== null }))
      const agrupaciones = grupoSchema
        .array()
        .parse(grupos.data)
        .map((g): AgrupacionDelJurado => ({
          id: g.id,
          nombre: g.name,
          orden: g.performance_order,
          noche: g.performance_night,
          categoria: { id: g.category.id, nombre: g.category.name, orden: g.category.sort_order },
          estado: estadoDeAgrupacion({
            descalificada: g.disqualified_at !== null,
            calificaciones: mias.filter((c) => c.group_id === g.id),
          }),
        }))
      const conVigente = new Set(mias.filter((c) => !c.anulada).map((c) => c.group_id))
      return {
        id: e.id,
        nombre: e.name,
        calificacionHabilitada: e.scoring_enabled,
        rankingPublicado: e.ranking_published,
        agrupaciones,
        avance: calcularAvance(
          agrupaciones.map((a) => ({ id: a.id, descalificada: a.estado === "descalificada" })),
          conVigente,
        ),
      }
    },
  })
