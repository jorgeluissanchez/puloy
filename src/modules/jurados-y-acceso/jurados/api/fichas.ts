import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query"
import { z } from "zod"
import { supabaseNavegador, type ClienteSupabase } from "@/platform/supabase"
import { RAIZ_JURADOS } from "../../shared/api/keys"
import { fichasDeJurados } from "../model/ficha-jurado"
import { aJurado } from "./jurados"

const perfilSchema = z.object({ id: z.string(), username: z.string(), full_name: z.string() })
const eventoSchema = z.object({ id: z.string(), name: z.string() })
const asignacionSchema = z.object({ juror_id: z.string(), event_id: z.string() })
const grupoSchema = z.object({ id: z.string(), event_id: z.string(), disqualified_at: z.string().nullable() })
const calificacionSchema = z.object({
  juror_id: z.string(),
  group_id: z.string(),
  annulled_at: z.string().nullable(),
  submitted_at: z.string(),
})

export const fichasKeys = { lista: () => [...RAIZ_JURADOS, "fichas"] as const }

/** Jurados con sus eventos y su avance (solo el admin lee todo, por RLS). */
export const fichasJuradosQuery = (cliente: ClienteSupabase) =>
  queryOptions({
    queryKey: fichasKeys.lista(),
    queryFn: async () => {
      const [perfiles, eventos, asignaciones, grupos, calificaciones] = await Promise.all([
        cliente.from("profiles").select("id,username,full_name").eq("role", "juror").order("full_name"),
        cliente.from("events").select("id,name"),
        cliente.from("event_jurors").select("juror_id,event_id"),
        cliente.from("groups").select("id,event_id,disqualified_at"),
        cliente.from("scores").select("juror_id,group_id,annulled_at,submitted_at"),
      ])
      for (const r of [perfiles, eventos, asignaciones, grupos, calificaciones]) if (r.error) throw r.error
      return fichasDeJurados({
        jurados: perfilSchema.array().parse(perfiles.data).map(aJurado),
        eventos: eventoSchema
          .array()
          .parse(eventos.data)
          .map((e) => ({ id: e.id, nombre: e.name })),
        asignaciones: asignacionSchema
          .array()
          .parse(asignaciones.data)
          .map((a) => ({ juradoId: a.juror_id, eventoId: a.event_id })),
        agrupaciones: grupoSchema
          .array()
          .parse(grupos.data)
          .map((g) => ({ id: g.id, eventoId: g.event_id, descalificada: g.disqualified_at !== null })),
        calificaciones: calificacionSchema
          .array()
          .parse(calificaciones.data)
          .map((c) => ({
            juradoId: c.juror_id,
            grupoId: c.group_id,
            anulada: c.annulled_at !== null,
            enviadaEl: c.submitted_at,
          })),
      })
    },
  })

export const eventosQuery = (cliente: ClienteSupabase) =>
  queryOptions({
    queryKey: [...RAIZ_JURADOS, "eventos"] as const,
    queryFn: async () => {
      const { data, error } = await cliente.from("events").select("id,name").order("starts_on")
      if (error) throw error
      return eventoSchema
        .array()
        .parse(data)
        .map((e) => ({ id: e.id, nombre: e.name }))
    },
  })

export function useAsignarAEvento() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ juradoId, eventoId }: { juradoId: string; eventoId: string }) => {
      const { error } = await supabaseNavegador()
        .from("event_jurors")
        .insert({ event_id: eventoId, juror_id: juradoId })
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_JURADOS }),
  })
}
