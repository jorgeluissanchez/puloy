import { queryOptions } from "@tanstack/react-query"
import { z } from "zod"
import type { ClienteSupabase } from "@/platform/supabase"
import { RAIZ_EVALUACION } from "../../shared/api/keys"
import { avancePorJurado } from "../model/avance-jurados"

const asignacionSchema = z.object({ profiles: z.object({ id: z.string(), full_name: z.string() }) })
const grupoSchema = z.object({
  id: z.string(),
  name: z.string(),
  performance_order: z.number(),
  performance_night: z.string(),
  disqualified_at: z.string().nullable(),
})
const calificacionSchema = z.object({ group_id: z.string(), juror_id: z.string(), annulled_at: z.string().nullable() })

export const avanceKeys = {
  delEvento: (eventoId: string) => [...RAIZ_EVALUACION, "admin", "avance", eventoId] as const,
}

/** Avance por jurado del evento (resumen del admin). */
export const avanceJuradosQuery = (cliente: ClienteSupabase, eventoId: string) =>
  queryOptions({
    queryKey: avanceKeys.delEvento(eventoId),
    queryFn: async () => {
      const [asignados, grupos] = await Promise.all([
        cliente.from("event_jurors").select("profiles(id,full_name)").eq("event_id", eventoId),
        cliente
          .from("groups")
          .select("id,name,performance_order,performance_night,disqualified_at")
          .eq("event_id", eventoId),
      ])
      if (asignados.error) throw asignados.error
      if (grupos.error) throw grupos.error
      const listaGrupos = grupoSchema.array().parse(grupos.data)
      const calificaciones =
        listaGrupos.length === 0
          ? { data: [], error: null }
          : await cliente
              .from("scores")
              .select("group_id,juror_id,annulled_at")
              .in(
                "group_id",
                listaGrupos.map((g) => g.id),
              )
      if (calificaciones.error) throw calificaciones.error
      return avancePorJurado({
        jurados: asignacionSchema
          .array()
          .parse(asignados.data)
          .map((a) => ({ id: a.profiles.id, nombre: a.profiles.full_name })),
        agrupaciones: listaGrupos.map((g) => ({
          id: g.id,
          nombre: g.name,
          orden: g.performance_order,
          noche: g.performance_night,
          descalificada: g.disqualified_at !== null,
        })),
        calificaciones: calificacionSchema
          .array()
          .parse(calificaciones.data)
          .map((c) => ({ grupoId: c.group_id, juradoId: c.juror_id, anulada: c.annulled_at !== null })),
      })
    },
  })
