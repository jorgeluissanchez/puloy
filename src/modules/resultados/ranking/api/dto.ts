import { z } from "zod"

/** Fila de `get_ranking`. `jurors_count` es null para jurados; `position` y `average` null sin calificaciones. */
export const filaRankingSchema = z.object({
  category_id: z.string(),
  category_name: z.string(),
  category_order: z.number(),
  group_id: z.string(),
  group_name: z.string(),
  average: z.coerce.number().nullable(),
  jurors_count: z.number().nullable(),
  position: z.number().nullable(),
  is_tie: z.boolean(),
})
export type FilaRanking = z.infer<typeof filaRankingSchema>

export interface ArgumentosRanking {
  p_event_id: string
}
