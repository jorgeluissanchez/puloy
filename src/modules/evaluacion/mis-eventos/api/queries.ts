import { queryOptions } from "@tanstack/react-query"
import { api } from "@/platform/api"
import { RAIZ_EVALUACION } from "../../shared/api/keys"
import type { EventoDelJurado } from "../model/evento"

export const misEventosKeys = { lista: () => [...RAIZ_EVALUACION, "mis-eventos"] as const }

/** RLS: el jurado solo ve los eventos a los que está asignado y sus propias calificaciones. */
export const misEventosQuery = () =>
  queryOptions({
    queryKey: misEventosKeys.lista(),
    queryFn: () => api.get<EventoDelJurado[]>("/api/mis-eventos"),
  })
