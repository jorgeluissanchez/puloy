import { queryOptions } from "@tanstack/react-query"
import type { ClienteSupabase } from "@/platform/supabase"
import { RAIZ_RESULTADOS } from "../../shared/api/keys"
import { filaRankingSchema, type ArgumentosRanking } from "./dto"
import { aRankingPorCategoria } from "./mapper"

export const rankingKeys = {
  delEvento: (eventoId: string) => [...RAIZ_RESULTADOS, "ranking", eventoId] as const,
  juradosDelEvento: (eventoId: string) => [...RAIZ_RESULTADOS, "jurados", eventoId] as const,
  ordenDeSalida: (eventoId: string) => [...RAIZ_RESULTADOS, "orden-salida", eventoId] as const,
}

/** Número de salida de cada agrupación (id → orden), para la placa del podio. */
export const ordenDeSalidaQuery = (cliente: ClienteSupabase, eventoId: string) =>
  queryOptions({
    queryKey: rankingKeys.ordenDeSalida(eventoId),
    queryFn: async () => {
      const { data, error } = await cliente.from("groups").select("id,performance_order").eq("event_id", eventoId)
      if (error) throw error
      return new Map((data as { id: string; performance_order: number }[]).map((g) => [g.id, g.performance_order]))
    },
  })

/** Para leer «2 de 5»: cuántos jurados tiene asignados el evento (solo admin). */
export const juradosDelEventoQuery = (cliente: ClienteSupabase, eventoId: string) =>
  queryOptions({
    queryKey: rankingKeys.juradosDelEvento(eventoId),
    queryFn: async () => {
      const { data, error } = await cliente.from("event_jurors").select("juror_id").eq("event_id", eventoId)
      if (error) throw error
      return data.length
    },
    staleTime: 0,
  })

/** Se recalcula al abrir: cambia con cada calificación, anulación o descalificación. */
export const rankingQuery = (cliente: ClienteSupabase, eventoId: string) =>
  queryOptions({
    queryKey: rankingKeys.delEvento(eventoId),
    queryFn: async () => {
      const args: ArgumentosRanking = { p_event_id: eventoId }
      const { data, error } = await cliente.rpc("get_ranking", args)
      if (error) throw error
      return aRankingPorCategoria(filaRankingSchema.array().parse(data))
    },
    staleTime: 0,
    retry: false,
  })
