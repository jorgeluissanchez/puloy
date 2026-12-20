import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import { RAIZ_EVENTOS } from "../../shared/api/keys"
import type { Evento, EventoValido, Interruptor } from "../model/evento"

function useInvalidarEventos() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: RAIZ_EVENTOS })
}

export function useCrearEvento() {
  const invalidar = useInvalidarEventos()
  return useMutation({
    mutationFn: (evento: EventoValido) => api.post<Evento>("/api/eventos", evento),
    onSuccess: invalidar,
  })
}

export function useActualizarEvento(id: string) {
  const invalidar = useInvalidarEventos()
  return useMutation({
    mutationFn: (evento: EventoValido) => api.put<void>(`/api/eventos/${seg(id)}`, evento),
    onSuccess: invalidar,
  })
}

export function useCambiarInterruptor(id: string) {
  const invalidar = useInvalidarEventos()
  return useMutation({
    mutationFn: (cambio: { interruptor: Interruptor; valor: boolean }) =>
      api.patch<void>(`/api/eventos/${seg(id)}/interruptores`, cambio),
    onSuccess: invalidar,
  })
}
