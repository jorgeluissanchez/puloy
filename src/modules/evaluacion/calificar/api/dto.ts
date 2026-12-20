import { z } from "zod"

/** Formas que devuelve PostgREST. Nunca salen de `api/` ni de `mocks/`. */
export const criterioFilaSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  weight: z.coerce.number(),
  sort_order: z.number(),
})
export type CriterioFila = z.infer<typeof criterioFilaSchema>

export const fichaFilaSchema = z.object({
  id: z.string(),
  name: z.string(),
  performance_order: z.number(),
  performance_night: z.string(),
  members_count: z.number().nullable(),
  disqualified_at: z.string().nullable(),
  disqualification_reason: z.string().nullable(),
  category: z.object({ name: z.string() }),
  event: z.object({ id: z.string(), name: z.string(), scoring_enabled: z.boolean() }),
})
export type FichaFila = z.infer<typeof fichaFilaSchema>

export const calificacionFilaSchema = z.object({
  id: z.string(),
  weighted_total: z.coerce.number(),
  penalized: z.boolean(),
  penalty_reason: z.string().nullable(),
  submitted_at: z.string(),
  annulled_at: z.string().nullable(),
  annulment_reason: z.string().nullable(),
  score_items: z.array(z.object({ criterion_id: z.string(), value: z.number() })),
})
export type CalificacionFila = z.infer<typeof calificacionFilaSchema>

export const SELECT_FICHA =
  "id,name,performance_order,performance_night,members_count,disqualified_at,disqualification_reason,category:categories!groups_category_id_fkey(name),event:events(id,name,scoring_enabled)"
export const SELECT_CALIFICACION =
  "id,weighted_total,penalized,penalty_reason,submitted_at,annulled_at,annulment_reason,score_items(criterion_id,value)"
export const SELECT_CRITERIO = "id,name,description,weight,sort_order"

export interface ArgumentosEnviar {
  p_group_id: string
  p_values: Record<string, number>
  p_penalized: boolean
  p_penalty_reason: string | null
}
