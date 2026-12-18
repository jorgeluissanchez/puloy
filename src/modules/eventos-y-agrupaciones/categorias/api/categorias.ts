import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query"
import { z } from "zod"
import { supabaseNavegador, type ClienteSupabase } from "@/platform/supabase"
import { RAIZ_EVENTOS } from "../../shared/api/keys"
import type { Categoria, CategoriaValida } from "../model/categoria"

const filaSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  sort_order: z.number(),
  groups: z.array(z.object({ id: z.string() })),
})

export const aCategoria = (f: z.infer<typeof filaSchema>): Categoria => ({
  id: f.id,
  nombre: f.name,
  descripcion: f.description ?? "",
  orden: f.sort_order,
  agrupaciones: f.groups.length,
})

const aEscritura = (c: CategoriaValida) => ({ name: c.nombre, description: c.descripcion || null, sort_order: c.orden })

export const categoriasKeys = { lista: (eventoId: string) => [...RAIZ_EVENTOS, "categorias", eventoId] as const }

export const categoriasQuery = (cliente: ClienteSupabase, eventoId: string) =>
  queryOptions({
    queryKey: categoriasKeys.lista(eventoId),
    queryFn: async () => {
      const { data, error } = await cliente
        .from("categories")
        .select("id,name,description,sort_order,groups(id)")
        .eq("event_id", eventoId)
        .order("sort_order")
      if (error) throw error
      return filaSchema.array().parse(data).map(aCategoria)
    },
  })

export function useGuardarCategoria(eventoId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, valores }: { id?: string; valores: CategoriaValida }) => {
      const tabla = supabaseNavegador().from("categories")
      const { error } = id
        ? await tabla.update(aEscritura(valores)).eq("id", id)
        : await tabla.insert({ ...aEscritura(valores), event_id: eventoId })
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_EVENTOS }),
  })
}

export function useBorrarCategoria() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabaseNavegador().from("categories").delete().eq("id", id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_EVENTOS }),
  })
}
