import { z } from "zod"
import { ruta, type RutaApi } from "@/platform/api/enrutador"
import {
  calificacionFilaSchema,
  criterioFilaSchema,
  fichaFilaSchema,
  SELECT_CALIFICACION,
  SELECT_CRITERIO,
  SELECT_FICHA,
} from "./dto"
import { aArgumentosEnviar, aCriterio, aFicha } from "./mapper"

const esquemaEnviar = z.object({
  notas: z.record(z.string(), z.number()),
  penalizada: z.boolean(),
  motivo: z.string().max(300),
})

/** Calificar: lo enviado no se edita, solo se crea. `submit_score` valida todo de nuevo en la base. */
export const rutasCalificar: RutaApi[] = [
  ruta("GET", "/criterios", async ({ supabase, requerir }) => {
    await requerir()
    const { data, error } = await supabase.from("criteria").select(SELECT_CRITERIO).order("sort_order")
    if (error) throw error
    return criterioFilaSchema.array().parse(data).map(aCriterio)
  }),

  ruta("GET", "/calificar/:grupoId", async ({ supabase, requerir, param }) => {
    await requerir()
    const { data, error } = await supabase.from("groups").select(SELECT_FICHA).eq("id", param("grupoId")).single()
    if (error) throw error
    return aFicha(fichaFilaSchema.parse(data))
  }),

  /** Filas tal cual (validadas): el navegador las mapea porque `enviadaEn` es un `Date`. RLS: el jurado ve las suyas. */
  ruta("GET", "/calificar/:grupoId/calificaciones", async ({ supabase, requerir, param }) => {
    await requerir()
    const { data, error } = await supabase
      .from("scores")
      .select(SELECT_CALIFICACION)
      .eq("group_id", param("grupoId"))
      .order("submitted_at", { ascending: false })
    if (error) throw error
    return calificacionFilaSchema.array().parse(data)
  }),

  ruta("POST", "/calificar/:grupoId/calificaciones", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("juror")
    const valores = await cuerpo(esquemaEnviar)
    const { data, error } = await supabase.rpc("submit_score", aArgumentosEnviar(param("grupoId"), valores))
    if (error) throw error
    return { id: data }
  }),
]
