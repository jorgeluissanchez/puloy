import { z } from "zod"

export const SELECT_LISTA =
  "id,name,performance_order,performance_night,members_count,disqualified_at,disqualification_reason,category:categories!groups_category_id_fkey(id,name),scores(id,juror:profiles!scores_juror_id_fkey(full_name))"
export const SELECT_FICHA = `${SELECT_LISTA},group_contacts(rep_name,rep_email,rep_phone),event:events(id,name,starts_on,ends_on)`

export const agrupacionFilaSchema = z.object({
  id: z.string(),
  name: z.string(),
  performance_order: z.number(),
  performance_night: z.string(),
  members_count: z.number().nullable(),
  disqualified_at: z.string().nullable(),
  disqualification_reason: z.string().nullable(),
  category: z.object({ id: z.string(), name: z.string() }),
  scores: z.array(z.object({ id: z.string(), juror: z.object({ full_name: z.string() }).nullable().optional() })),
})

export const fichaFilaSchema = agrupacionFilaSchema.extend({
  group_contacts: z
    .object({ rep_name: z.string(), rep_email: z.string().nullable(), rep_phone: z.string().nullable() })
    .nullable(),
  event: z.object({ id: z.string(), name: z.string(), starts_on: z.string(), ends_on: z.string() }),
})

export type AgrupacionFila = z.infer<typeof agrupacionFilaSchema>
export type FichaFila = z.infer<typeof fichaFilaSchema>
