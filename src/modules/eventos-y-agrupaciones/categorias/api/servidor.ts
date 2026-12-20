import { ruta, type RutaApi } from "@/platform/api/enrutador"
import { esquemaCategoria } from "../model/categoria"
import { aCategoria, aEscrituraCategoria, categoriaFilaSchema } from "./categorias"

export const rutasCategorias: RutaApi[] = [
  ruta("GET", "/eventos/:id/categorias", async ({ supabase, requerir, param }) => {
    await requerir()
    const { data, error } = await supabase
      .from("categories")
      .select("id,name,description,sort_order,groups!groups_category_id_fkey(id)")
      .eq("event_id", param("id"))
      .order("sort_order")
    if (error) throw error
    return categoriaFilaSchema.array().parse(data).map(aCategoria)
  }),

  ruta("POST", "/eventos/:id/categorias", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("admin")
    const valores = await cuerpo(esquemaCategoria)
    const { error } = await supabase
      .from("categories")
      .insert({ ...aEscrituraCategoria(valores), event_id: param("id") })
    if (error) throw error
  }),

  ruta("PUT", "/categorias/:id", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("admin")
    const valores = await cuerpo(esquemaCategoria)
    const { error } = await supabase.from("categories").update(aEscrituraCategoria(valores)).eq("id", param("id"))
    if (error) throw error
  }),

  ruta("DELETE", "/categorias/:id", async ({ supabase, requerir, param }) => {
    await requerir("admin")
    const { error } = await supabase.from("categories").delete().eq("id", param("id"))
    if (error) throw error
  }),
]
