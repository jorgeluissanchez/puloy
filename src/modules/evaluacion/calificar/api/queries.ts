import { queryOptions } from "@tanstack/react-query"
import type { ClienteSupabase } from "@/platform/supabase"
import {
  calificacionFilaSchema,
  criterioFilaSchema,
  fichaFilaSchema,
  SELECT_CALIFICACION,
  SELECT_CRITERIO,
  SELECT_FICHA,
} from "./dto"
import { calificarKeys } from "./keys"
import { aCalificacion, aCriterio, aFicha } from "./mapper"

export const criteriosQuery = (cliente: ClienteSupabase) =>
  queryOptions({
    queryKey: calificarKeys.criterios(),
    staleTime: Number.POSITIVE_INFINITY,
    queryFn: async () => {
      const { data, error } = await cliente.from("criteria").select(SELECT_CRITERIO).order("sort_order")
      if (error) throw error
      return criterioFilaSchema.array().parse(data).map(aCriterio)
    },
  })

export const fichaQuery = (cliente: ClienteSupabase, grupoId: string) =>
  queryOptions({
    queryKey: calificarKeys.ficha(grupoId),
    queryFn: async () => {
      const { data, error } = await cliente.from("groups").select(SELECT_FICHA).eq("id", grupoId).single()
      if (error) throw error
      return aFicha(fichaFilaSchema.parse(data))
    },
  })

/** RLS: el jurado solo ve las suyas. */
export const calificacionesQuery = (cliente: ClienteSupabase, grupoId: string) =>
  queryOptions({
    queryKey: calificarKeys.calificaciones(grupoId),
    queryFn: async () => {
      const { data, error } = await cliente
        .from("scores")
        .select(SELECT_CALIFICACION)
        .eq("group_id", grupoId)
        .order("submitted_at", { ascending: false })
      if (error) throw error
      return calificacionFilaSchema.array().parse(data).map(aCalificacion)
    },
  })
