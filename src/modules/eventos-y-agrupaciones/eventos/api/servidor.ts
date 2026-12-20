import { z } from "zod"
import { ruta, type RutaApi } from "@/platform/api/enrutador"
import { esquemaEvento } from "../model/evento"
import { eventoFilaSchema, SELECT_EVENTO } from "./dto"
import { aEscritura, aEvento } from "./mapper"

const esquemaInterruptor = z.object({ interruptor: z.enum(["calificacion", "ranking"]), valor: z.boolean() })

/** `/api/eventos`: lectura con la sesión (RLS: el admin ve todos; el jurado, los suyos); escritura solo admin. */
export const rutasEventos: RutaApi[] = [
  ruta("GET", "/eventos", async ({ supabase, requerir }) => {
    await requerir()
    const { data, error } = await supabase.from("events").select(SELECT_EVENTO).order("starts_on", { ascending: false })
    if (error) throw error
    return eventoFilaSchema.array().parse(data).map(aEvento)
  }),

  ruta("POST", "/eventos", async ({ supabase, requerir, cuerpo }) => {
    await requerir("admin")
    const evento = await cuerpo(esquemaEvento)
    const { data, error } = await supabase.from("events").insert(aEscritura(evento)).select(SELECT_EVENTO).single()
    if (error) throw error
    return aEvento(eventoFilaSchema.parse(data))
  }),

  ruta("GET", "/eventos/:id", async ({ supabase, requerir, param }) => {
    await requerir()
    const { data, error } = await supabase.from("events").select(SELECT_EVENTO).eq("id", param("id")).single()
    if (error) throw error
    return aEvento(eventoFilaSchema.parse(data))
  }),

  ruta("PUT", "/eventos/:id", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("admin")
    const evento = await cuerpo(esquemaEvento)
    const { error } = await supabase.from("events").update(aEscritura(evento)).eq("id", param("id"))
    if (error) throw error
  }),

  ruta("PATCH", "/eventos/:id/interruptores", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("admin")
    const { interruptor, valor } = await cuerpo(esquemaInterruptor)
    const cambio = interruptor === "calificacion" ? { scoring_enabled: valor } : { ranking_published: valor }
    const { error } = await supabase.from("events").update(cambio).eq("id", param("id"))
    if (error) throw error
  }),
]
