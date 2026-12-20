import { queryOptions } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import { RAIZ_RESULTADOS } from "../../shared/api/keys"
import type { aRankingPorCategoria } from "./mapper"

export const rankingKeys = {
  delEvento: (eventoId: string) => [...RAIZ_RESULTADOS, "ranking", eventoId] as const,
  juradosDelEvento: (eventoId: string) => [...RAIZ_RESULTADOS, "jurados", eventoId] as const,
  ordenDeSalida: (eventoId: string) => [...RAIZ_RESULTADOS, "orden-salida", eventoId] as const,
}

/** Número de salida de cada agrupación (id → orden), para la placa del podio. */
export const ordenDeSalidaQuery = (eventoId: string) =>
  queryOptions({
    queryKey: rankingKeys.ordenDeSalida(eventoId),
    queryFn: async () =>
      new Map(
        (await api.get<{ id: string; orden: number }[]>(`/api/eventos/${seg(eventoId)}/orden-salida`)).map((g) => [
          g.id,
          g.orden,
        ]),
      ),
  })

/** Para leer «2 de 5»: cuántos jurados tiene asignados el evento (solo admin). */
export const juradosDelEventoQuery = (eventoId: string) =>
  queryOptions({
    queryKey: rankingKeys.juradosDelEvento(eventoId),
    queryFn: async () => (await api.get<unknown[]>(`/api/eventos/${seg(eventoId)}/jurados`)).length,
    staleTime: 0,
  })

/** Se recalcula al abrir: cambia con cada calificación, anulación o descalificación. */
export const rankingQuery = (eventoId: string) =>
  queryOptions({
    queryKey: rankingKeys.delEvento(eventoId),
    queryFn: () => api.get<ReturnType<typeof aRankingPorCategoria>>(`/api/eventos/${seg(eventoId)}/ranking`),
    staleTime: 0,
    retry: false,
  })
