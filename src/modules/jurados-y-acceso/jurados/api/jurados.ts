import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query"
import { z } from "zod"
import { supabaseNavegador, type ClienteSupabase } from "@/platform/supabase"
import { RAIZ_JURADOS } from "../../shared/api/keys"
import type { Jurado } from "../model/jurado"

const perfilSchema = z.object({ id: z.string(), username: z.string(), full_name: z.string() })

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

export const juradosQuery = (cliente: ClienteSupabase) =>
  queryOptions({
    queryKey: juradosKeys.lista(),
    queryFn: async () => {
      const { data, error } = await cliente
        .from("profiles")
        .select("id,username,full_name")
        .eq("role", "juror")
        .order("full_name")
      if (error) throw error
      return perfilSchema.array().parse(data).map(aJurado)
    },
  })

const asignacionSchema = z.object({ juror_id: z.string(), profiles: perfilSchema })

export const juradosDelEventoQuery = (cliente: ClienteSupabase, eventoId: string) =>
  queryOptions({
    queryKey: juradosKeys.delEvento(eventoId),
    queryFn: async () => {
      const { data, error } = await cliente
        .from("event_jurors")
        .select("juror_id,profiles(id,username,full_name)")
        .eq("event_id", eventoId)
      if (error) throw error
      return asignacionSchema
        .array()
        .parse(data)
        .map((a) => aJurado(a.profiles))
        .toSorted((a, b) => a.nombre.localeCompare(b.nombre, "es"))
    },
  })

const grupoSchema = z.object({ id: z.string(), performance_order: z.number(), disqualified_at: z.string().nullable() })
const calificacionSchema = z.object({ juror_id: z.string(), group_id: z.string(), annulled_at: z.string().nullable() })

/** Agrupaciones del evento y calificaciones de sus jurados: lo que hace falta para el collar de cada uno. */
export const avanceJuradosQuery = (cliente: ClienteSupabase, eventoId: string) =>
  queryOptions({
    queryKey: juradosKeys.avance(eventoId),
    queryFn: async () => {
      const grupos = await cliente
        .from("groups")
        .select("id,performance_order,disqualified_at")
        .eq("event_id", eventoId)
      if (grupos.error) throw grupos.error
      const agrupaciones = grupoSchema
        .array()
        .parse(grupos.data)
        .map((g) => ({ id: g.id, orden: g.performance_order, descalificada: g.disqualified_at !== null }))
      if (agrupaciones.length === 0) return { agrupaciones, calificaciones: [] }
      const scores = await cliente
        .from("scores")
        .select("juror_id,group_id,annulled_at")
        .in(
          "group_id",
          agrupaciones.map((g) => g.id),
        )
      if (scores.error) throw scores.error
      const calificaciones = calificacionSchema
        .array()
        .parse(scores.data)
        .map((c) => ({ juradoId: c.juror_id, grupoId: c.group_id, anulada: c.annulled_at !== null }))
      return { agrupaciones, calificaciones }
    },
  })

export function useAsignarJurado(eventoId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (juradoId: string) => {
      const { error } = await supabaseNavegador()
        .from("event_jurors")
        .insert({ event_id: eventoId, juror_id: juradoId })
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_JURADOS }),
  })
}

export function useQuitarJurado(eventoId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (juradoId: string) => {
      const { error } = await supabaseNavegador()
        .from("event_jurors")
        .delete()
        .eq("event_id", eventoId)
        .eq("juror_id", juradoId)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_JURADOS }),
  })
}
