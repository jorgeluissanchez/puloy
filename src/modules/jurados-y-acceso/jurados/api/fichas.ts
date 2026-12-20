import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import { RAIZ_JURADOS } from "../../shared/api/keys"
import type { fichasDeJurados } from "../model/ficha-jurado"

export const fichasKeys = { lista: () => [...RAIZ_JURADOS, "fichas"] as const }

/** Jurados con sus eventos y su avance (solo el admin). */
export const fichasJuradosQuery = () =>
  queryOptions({
    queryKey: fichasKeys.lista(),
    queryFn: () => api.get<ReturnType<typeof fichasDeJurados>>("/api/jurados/fichas"),
  })

export const eventosQuery = () =>
  queryOptions({
    queryKey: [...RAIZ_JURADOS, "eventos"] as const,
    queryFn: async () =>
      (await api.get<{ id: string; nombre: string; inicio: string }[]>("/api/eventos"))
        .toSorted((a, b) => a.inicio.localeCompare(b.inicio))
        .map((e) => ({ id: e.id, nombre: e.nombre })),
  })

export function useAsignarAEvento() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ juradoId, eventoId }: { juradoId: string; eventoId: string }) =>
      api.post<void>(`/api/eventos/${seg(eventoId)}/jurados`, { juradoId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_JURADOS }),
  })
}
