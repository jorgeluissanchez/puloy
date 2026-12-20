import { z } from "zod"

/** Formas de PostgREST para el panel de calificaciones del admin. Nunca salen de `api/` ni de `mocks/`. */
export const grupoFilaSchema = z.object({
  id: z.string(),
  name: z.string(),
  performance_order: z.number(),
  performance_night: z.string(),
  category: z.object({ name: z.string(), sort_order: z.number() }),
})
export type GrupoFila = z.infer<typeof grupoFilaSchema>

export const calificacionAdminFilaSchema = z.object({
  id: z.string(),
  group_id: z.string(),
  weighted_total: z.coerce.number(),
  penalized: z.boolean(),
  penalty_reason: z.string().nullable(),
  submitted_at: z.string(),
  annulled_at: z.string().nullable(),
  annulment_reason: z.string().nullable(),
  juror: z.object({ id: z.string(), full_name: z.string() }),
  score_items: z.array(z.object({ criterion_id: z.string(), value: z.number() })),
})
export type CalificacionAdminFila = z.infer<typeof calificacionAdminFilaSchema>

export const criterioFilaSchema = z.object({
  id: z.string(),
  name: z.string(),
  weight: z.coerce.number(),
  sort_order: z.number(),
})

export const SELECT_GRUPO =
  "id,name,performance_order,performance_night,category:categories!groups_category_id_fkey(name,sort_order)"
export const SELECT_CALIFICACION_ADMIN =
  "id,group_id,weighted_total,penalized,penalty_reason,submitted_at,annulled_at,annulment_reason,juror:profiles!scores_juror_id_fkey(id,full_name),score_items(criterion_id,value)"

export interface ArgumentosAnular {
  p_score_id: string
  p_reason: string
}
