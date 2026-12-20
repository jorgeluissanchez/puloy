import { queryOptions } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import { RAIZ_EVALUACION } from "../../shared/api/keys"
import type { Avance } from "../../shared/model/avance"
import type { AgrupacionDelJurado } from "../model/orden"

export interface EventoParaCalificar {
  id: string
  nombre: string
  calificacionHabilitada: boolean
  rankingPublicado: boolean
  agrupaciones: AgrupacionDelJurado[]
  avance: Avance
}

export const agrupacionesKeys = { evento: (id: string) => [...RAIZ_EVALUACION, "evento", id] as const }

export const eventoParaCalificarQuery = (eventoId: string) =>
  queryOptions({
    queryKey: agrupacionesKeys.evento(eventoId),
    queryFn: () => api.get<EventoParaCalificar>(`/api/mis-eventos/${seg(eventoId)}`),
  })
