import { z } from "zod"
import { filaRankingSchema } from "../../ranking/api/dto"

/** Forma del jsonb de `get_report_data`. Nunca sale de `api/` ni de `mocks/`. */
export const datosReporteSchema = z.object({
  event: z.object({ id: z.string(), name: z.string(), starts_on: z.string(), ends_on: z.string(), venue: z.string() }),
  generated_at: z.string(),
  criteria: z.array(z.object({ id: z.string(), name: z.string(), weight: z.coerce.number() })),
  ranking: z.array(filaRankingSchema),
  groups: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      category_id: z.string(),
      performance_night: z.string(),
      performance_order: z.number(),
      disqualified: z.boolean(),
      disqualification_reason: z.string().nullable(),
      penalties_count: z.number(),
      criteria_averages: z.array(z.object({ criterion_id: z.string(), average: z.coerce.number().nullable() })),
    }),
  ),
  categories: z.array(z.object({ id: z.string(), name: z.string(), sort_order: z.number() })),
})
export type DatosReporte = z.infer<typeof datosReporteSchema>

export interface ArgumentosReporte {
  p_event_id: string
}
