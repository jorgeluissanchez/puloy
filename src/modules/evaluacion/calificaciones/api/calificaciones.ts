import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import { RAIZ_EVALUACION } from "../../shared/api/keys"
import type { CalificacionAdmin } from "../model/calificacion-admin"

export const calificacionesKeys = {
  delEvento: (eventoId: string) => [...RAIZ_EVALUACION, "admin", "calificaciones", eventoId] as const,
}

/** Todas las calificaciones del evento (vigentes y anuladas). Solo el admin. */
export const calificacionesEventoQuery = (eventoId: string) =>
  queryOptions({
    queryKey: calificacionesKeys.delEvento(eventoId),
    queryFn: () => api.get<CalificacionAdmin[]>(`/api/eventos/${seg(eventoId)}/calificaciones`),
  })

export function useAnularCalificacion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, motivo }: { id: string; motivo: string }) =>
      api.post<void>(`/api/calificaciones/${seg(id)}/anulacion`, { motivo }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_EVALUACION }),
  })
}
