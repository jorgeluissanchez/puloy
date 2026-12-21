import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import { RAIZ_EVENTOS } from "../../shared/api/keys"
import { eventosKeys } from "./keys"
import type { Evento, EventoValido, Interruptor } from "../model/evento"
import type { cambioDeImagen } from "../model/imagen-evento"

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

/** Sube (reemplaza) o quita la imagen del evento. */
export function useGuardarImagenEvento() {
  const invalidar = useInvalidarEventos()
  return useMutation({
    mutationFn: ({ id, cambio }: { id: string; cambio: NonNullable<ReturnType<typeof cambioDeImagen>> }) => {
      if (cambio.tipo === "quitar") return api.delete<void>(`/api/eventos/${seg(id)}/imagen`)
      const formulario = new FormData()
      formulario.set("archivo", cambio.archivo)
      return api
        .post<{ ruta: string; url: string | null }>(`/api/eventos/${seg(id)}/imagen`, formulario)
        .then(() => undefined)
    },
    onSettled: invalidar,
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

/** Borra el evento y su configuración (409 `event_has_scores` si ya hay calificaciones). */
export function useEliminarEvento() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/api/eventos/${seg(id)}`),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: eventosKeys.detalle(id) })
      return queryClient.invalidateQueries({ queryKey: RAIZ_EVENTOS })
    },
  })
}
