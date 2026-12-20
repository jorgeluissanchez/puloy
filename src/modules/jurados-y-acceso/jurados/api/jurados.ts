import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query"
import { z } from "zod"
import { api, seg } from "@/platform/api"
import { RAIZ_JURADOS } from "../../shared/api/keys"
import type { Jurado } from "../model/jurado"

export const perfilSchema = z.object({ id: z.string(), username: z.string(), full_name: z.string() })

export const aJurado = (p: z.infer<typeof perfilSchema>): Jurado => ({
  id: p.id,
  nombre: p.full_name,
  usuario: p.username,
})

export const juradosKeys = {
  lista: () => [...RAIZ_JURADOS, "lista"] as const,
  delEvento: (eventoId: string) => [...RAIZ_JURADOS, "evento", eventoId] as const,
  avance: (eventoId: string) => [...RAIZ_JURADOS, "evento", eventoId, "avance"] as const,
}

export interface AvanceDelEvento {
  agrupaciones: { id: string; orden: number; descalificada: boolean }[]
  calificaciones: { juradoId: string; grupoId: string; anulada: boolean }[]
}

export const juradosQuery = () =>
  queryOptions({ queryKey: juradosKeys.lista(), queryFn: () => api.get<Jurado[]>("/api/jurados") })

export const juradosDelEventoQuery = (eventoId: string) =>
  queryOptions({
    queryKey: juradosKeys.delEvento(eventoId),
    queryFn: () => api.get<Jurado[]>(`/api/eventos/${seg(eventoId)}/jurados`),
  })

/** Agrupaciones del evento y calificaciones de sus jurados: lo que hace falta para el collar de cada uno. */
export const avanceJuradosQuery = (eventoId: string) =>
  queryOptions({
    queryKey: juradosKeys.avance(eventoId),
    queryFn: () => api.get<AvanceDelEvento>(`/api/eventos/${seg(eventoId)}/jurados/avance`),
  })

export function useAsignarJurado(eventoId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (juradoId: string) => api.post<void>(`/api/eventos/${seg(eventoId)}/jurados`, { juradoId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_JURADOS }),
  })
}

export function useQuitarJurado(eventoId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (juradoId: string) => api.delete(`/api/eventos/${seg(eventoId)}/jurados/${seg(juradoId)}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_JURADOS }),
  })
}
