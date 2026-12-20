import { queryOptions } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import type { Evento } from "../model/evento"
import { eventosKeys } from "./keys"

export const eventosQuery = () =>
  queryOptions({
    queryKey: eventosKeys.lista(),
    queryFn: () => api.get<Evento[]>("/api/eventos"),
  })

export const eventoQuery = (id: string) =>
  queryOptions({
    queryKey: eventosKeys.detalle(id),
    queryFn: () => api.get<Evento>(`/api/eventos/${seg(id)}`),
  })
