import { queryOptions } from "@tanstack/react-query"
import type { ClienteSupabase } from "@/platform/supabase"
import { eventoFilaSchema, SELECT_EVENTO } from "./dto"
import { eventosKeys } from "./keys"
import { aEvento } from "./mapper"

export const eventosQuery = (cliente: ClienteSupabase) =>
  queryOptions({
    queryKey: eventosKeys.lista(),
    queryFn: async () => {
      const { data, error } = await cliente
        .from("events")
        .select(SELECT_EVENTO)
        .order("starts_on", { ascending: false })
      if (error) throw error
      return eventoFilaSchema.array().parse(data).map(aEvento)
    },
  })

export const eventoQuery = (cliente: ClienteSupabase, id: string) =>
  queryOptions({
    queryKey: eventosKeys.detalle(id),
    queryFn: async () => {
      const { data, error } = await cliente.from("events").select(SELECT_EVENTO).eq("id", id).single()
      if (error) throw error
      return aEvento(eventoFilaSchema.parse(data))
    },
  })
