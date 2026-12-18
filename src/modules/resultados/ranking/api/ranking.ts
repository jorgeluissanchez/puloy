import { queryOptions } from "@tanstack/react-query"
import type { ClienteSupabase } from "@/platform/supabase"
import { RAIZ_RESULTADOS } from "../../shared/api/keys"
import { filaRankingSchema, type ArgumentosRanking } from "./dto"
import { aRankingPorCategoria } from "./mapper"

export const rankingKeys = { delEvento: (eventoId: string) => [...RAIZ_RESULTADOS, "ranking", eventoId] as const }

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
