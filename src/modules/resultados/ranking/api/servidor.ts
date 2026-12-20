import { ruta, type RutaApi } from "@/platform/api/enrutador"
import { filaRankingSchema, type ArgumentosRanking } from "./dto"
import { aRankingPorCategoria } from "./mapper"

export const rutasRanking: RutaApi[] = [
  /** `get_ranking` decide: el admin siempre; el jurado solo si está publicado (`ranking_not_published`). */
  ruta("GET", "/eventos/:id/ranking", async ({ supabase, requerir, param }) => {
    await requerir()
    const args: ArgumentosRanking = { p_event_id: param("id") }
    const { data, error } = await supabase.rpc("get_ranking", args)
    if (error) throw error
    return aRankingPorCategoria(filaRankingSchema.array().parse(data))
  }),

  ruta("GET", "/eventos/:id/orden-salida", async ({ supabase, requerir, param }) => {
    await requerir()
    const { data, error } = await supabase.from("groups").select("id,performance_order").eq("event_id", param("id"))
    if (error) throw error
    return data.map((g) => ({ id: g.id, orden: g.performance_order }))
  }),
]
