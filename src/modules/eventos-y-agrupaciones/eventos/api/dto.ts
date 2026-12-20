import { z } from "zod"

export const eventoFilaSchema = z.object({
  id: z.string(),
  name: z.string(),
  starts_on: z.string(),
  ends_on: z.string(),
  venue: z.string(),
  description: z.string().nullable(),
  image_path: z.string().nullable(),
  scoring_enabled: z.boolean(),
  ranking_published: z.boolean(),
})
export type EventoFila = z.infer<typeof eventoFilaSchema>

export const SELECT_EVENTO = "id,name,starts_on,ends_on,venue,description,image_path,scoring_enabled,ranking_published"

export interface EventoEscritura {
  name: string
  starts_on: string
  ends_on: string
  venue: string
  description: string | null
}
