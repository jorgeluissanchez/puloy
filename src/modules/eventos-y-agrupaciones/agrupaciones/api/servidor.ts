import { z } from "zod"
import { ruta, type ClienteDeRuta, type RutaApi } from "@/platform/api/enrutador"
import { esquemaAgrupacion, esquemaDescalificacion, type AgrupacionValida } from "../model/agrupacion"
import { agrupacionFilaSchema, fichaFilaSchema, SELECT_FICHA, SELECT_LISTA } from "./dto"
import { aAgrupacion, aEscrituraContacto, aEscrituraGrupo, aFicha } from "./mapper"

const esquemaGuardar = z.object({ valores: esquemaAgrupacion, conContacto: z.boolean().default(true) })
const esquemaCambioDescalificacion = z.object({ motivo: esquemaDescalificacion.shape.motivo.nullable() })

async function guardarContacto(supabase: ClienteDeRuta, grupoId: string, valores: AgrupacionValida) {
  const contacto = aEscrituraContacto(grupoId, valores)
  const { error } = contacto
    ? await supabase.from("group_contacts").upsert(contacto, { onConflict: "group_id" })
    : await supabase.from("group_contacts").delete().eq("group_id", grupoId)
  if (error) throw error
}

/** Agrupaciones del evento (RF-11) y su ficha. Escritura solo admin; la base valida orden, noche y categoría. */
export const rutasAgrupaciones: RutaApi[] = [
  ruta("GET", "/eventos/:id/agrupaciones", async ({ supabase, requerir, param }) => {
    await requerir()
    const { data, error } = await supabase
      .from("groups")
      .select(SELECT_LISTA)
      .eq("event_id", param("id"))
      .order("performance_night")
      .order("performance_order")
    if (error) throw error
    return agrupacionFilaSchema.array().parse(data).map(aAgrupacion)
  }),

  ruta("POST", "/eventos/:id/agrupaciones", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("admin")
    const { valores, conContacto } = await cuerpo(esquemaGuardar)
    const { data, error } = await supabase
      .from("groups")
      .insert({ ...aEscrituraGrupo(valores), event_id: param("id") })
      .select("id")
      .single()
    if (error) throw error
    if (conContacto) await guardarContacto(supabase, data.id, valores)
    return { id: data.id }
  }),

  ruta("GET", "/agrupaciones/:id", async ({ supabase, requerir, param }) => {
    await requerir("admin")
    const { data, error } = await supabase.from("groups").select(SELECT_FICHA).eq("id", param("id")).single()
    if (error) throw error
    return aFicha(fichaFilaSchema.parse(data))
  }),

  ruta("PUT", "/agrupaciones/:id", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("admin")
    const { valores, conContacto } = await cuerpo(esquemaGuardar)
    const { error } = await supabase.from("groups").update(aEscrituraGrupo(valores)).eq("id", param("id"))
    if (error) throw error
    if (conContacto) await guardarContacto(supabase, param("id"), valores)
    return { id: param("id") }
  }),

  ruta("DELETE", "/agrupaciones/:id", async ({ supabase, requerir, param }) => {
    await requerir("admin")
    const { error } = await supabase.from("groups").delete().eq("id", param("id"))
    if (error) throw error
  }),

  /** Descalificar guarda fecha y motivo juntos (check de la base); `motivo: null` revierte. */
  ruta("PUT", "/agrupaciones/:id/descalificacion", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("admin")
    const { motivo } = await cuerpo(esquemaCambioDescalificacion)
    const cambios = motivo
      ? { disqualified_at: new Date().toISOString(), disqualification_reason: motivo }
      : { disqualified_at: null, disqualification_reason: null }
    const { error } = await supabase.from("groups").update(cambios).eq("id", param("id"))
    if (error) throw error
  }),
]
