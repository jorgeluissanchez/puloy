import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query"
import { z } from "zod"
import { api, seg } from "@/platform/api"
import { RAIZ_EVENTOS } from "../../shared/api/keys"
import type { Categoria, CategoriaValida } from "../model/categoria"

export const categoriaFilaSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  sort_order: z.number(),
  groups: z.array(z.object({ id: z.string() })),
})

export const aCategoria = (f: z.infer<typeof categoriaFilaSchema>): Categoria => ({
  id: f.id,
  nombre: f.name,
  descripcion: f.description ?? "",
  orden: f.sort_order,
  agrupaciones: f.groups.length,
})

export const aEscrituraCategoria = (c: CategoriaValida) => ({
  name: c.nombre,
  description: c.descripcion || null,
  sort_order: c.orden,
})

export const categoriasKeys = { lista: (eventoId: string) => [...RAIZ_EVENTOS, "categorias", eventoId] as const }

export const categoriasQuery = (eventoId: string) =>
  queryOptions({
    queryKey: categoriasKeys.lista(eventoId),
    queryFn: () => api.get<Categoria[]>(`/api/eventos/${seg(eventoId)}/categorias`),
  })

export function useGuardarCategoria(eventoId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, valores }: { id?: string; valores: CategoriaValida }) =>
      id
        ? api.put<void>(`/api/categorias/${seg(id)}`, valores)
        : api.post<void>(`/api/eventos/${seg(eventoId)}/categorias`, valores),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_EVENTOS }),
  })
}

export function useBorrarCategoria() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/categorias/${seg(id)}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_EVENTOS }),
  })
}
