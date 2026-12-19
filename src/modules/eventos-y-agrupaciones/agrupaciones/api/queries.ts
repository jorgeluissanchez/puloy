import { queryOptions } from "@tanstack/react-query"
import type { ClienteSupabase } from "@/platform/supabase"
import { RAIZ_EVENTOS } from "../../shared/api/keys"
import { agrupacionFilaSchema, fichaFilaSchema, SELECT_FICHA, SELECT_LISTA } from "./dto"
import { aAgrupacion, aFicha } from "./mapper"

export const agrupacionesKeys = {
  lista: (eventoId: string) => [...RAIZ_EVENTOS, "agrupaciones", eventoId] as const,
  ficha: (grupoId: string) => [...RAIZ_EVENTOS, "agrupacion", grupoId] as const,
}

/** RF-11: por noche y orden de salida. */
export const agrupacionesQuery = (cliente: ClienteSupabase, eventoId: string) =>
  queryOptions({
    queryKey: agrupacionesKeys.lista(eventoId),
    queryFn: async () => {
      const { data, error } = await cliente
        .from("groups")
        .select(SELECT_LISTA)
        .eq("event_id", eventoId)
        .order("performance_night")
        .order("performance_order")
      if (error) throw error
      return agrupacionFilaSchema.array().parse(data).map(aAgrupacion)
    },
  })

export const fichaAdminQuery = (cliente: ClienteSupabase, grupoId: string) =>
  queryOptions({
    queryKey: agrupacionesKeys.ficha(grupoId),
    queryFn: async () => {
      const { data, error } = await cliente.from("groups").select(SELECT_FICHA).eq("id", grupoId).single()
      if (error) throw error
      return aFicha(fichaFilaSchema.parse(data))
    },
  })

/** Para leer «2 de 5» en el programa: jurados asignados al evento. */
export const juradosAsignadosQuery = (cliente: ClienteSupabase, eventoId: string) =>
  queryOptions({
    queryKey: [...RAIZ_EVENTOS, "jurados-asignados", eventoId] as const,
    queryFn: async () => {
      const { data, error } = await cliente.from("event_jurors").select("juror_id").eq("event_id", eventoId)
      if (error) throw error
      return data.length
    },
  })
