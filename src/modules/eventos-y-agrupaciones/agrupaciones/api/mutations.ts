import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import { RAIZ_EVENTOS } from "../../shared/api/keys"
import type { AgrupacionValida } from "../model/agrupacion"

function useInvalidar() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: RAIZ_EVENTOS })
}

export function useGuardarAgrupacion(eventoId: string) {
  const invalidar = useInvalidar()
  return useMutation({
    mutationFn: async ({
      id,
      valores,
      conContacto = true,
    }: {
      id?: string
      valores: AgrupacionValida
      conContacto?: boolean
    }) => {
      const cuerpo = { valores, conContacto }
      const r = id
        ? await api.put<{ id: string }>(`/api/agrupaciones/${seg(id)}`, cuerpo)
        : await api.post<{ id: string }>(`/api/eventos/${seg(eventoId)}/agrupaciones`, cuerpo)
      return r.id
    },
    onSuccess: invalidar,
  })
}

export function useBorrarAgrupacion() {
  const invalidar = useInvalidar()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/agrupaciones/${seg(id)}`),
    onSuccess: invalidar,
  })
}

/** Descalificar guarda fecha y motivo juntos; `null` revierte. */
export function useDescalificacion(grupoId: string) {
  const invalidar = useInvalidar()
  return useMutation({
    mutationFn: (motivo: string | null) =>
      api.put<void>(`/api/agrupaciones/${seg(grupoId)}/descalificacion`, { motivo }),
    onSuccess: invalidar,
  })
}
