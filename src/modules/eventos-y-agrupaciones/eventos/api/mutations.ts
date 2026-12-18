import { useMutation, useQueryClient } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { RAIZ_EVENTOS } from "../../shared/api/keys"
import type { EventoValido, Interruptor } from "../model/evento"
import { eventoFilaSchema, SELECT_EVENTO } from "./dto"
import { aEscritura, aEvento } from "./mapper"

function useInvalidarEventos() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: RAIZ_EVENTOS })
}

export function useCrearEvento() {
  const invalidar = useInvalidarEventos()
  return useMutation({
    mutationFn: async (evento: EventoValido) => {
      const { data, error } = await supabaseNavegador()
        .from("events")
        .insert(aEscritura(evento))
        .select(SELECT_EVENTO)
        .single()
      if (error) throw error
      return aEvento(eventoFilaSchema.parse(data))
    },
    onSuccess: invalidar,
  })
}

export function useActualizarEvento(id: string) {
  const invalidar = useInvalidarEventos()
  return useMutation({
    mutationFn: async (evento: EventoValido) => {
      const { error } = await supabaseNavegador().from("events").update(aEscritura(evento)).eq("id", id)
      if (error) throw error
    },
    onSuccess: invalidar,
  })
}

const cambio = (interruptor: Interruptor, valor: boolean) =>
  interruptor === "calificacion" ? { scoring_enabled: valor } : { ranking_published: valor }

export function useCambiarInterruptor(id: string) {
  const invalidar = useInvalidarEventos()
  return useMutation({
    mutationFn: async ({ interruptor, valor }: { interruptor: Interruptor; valor: boolean }) => {
      const { error } = await supabaseNavegador().from("events").update(cambio(interruptor, valor)).eq("id", id)
      if (error) throw error
    },
    onSuccess: invalidar,
  })
}
