import { queryOptions } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import { RAIZ_EVALUACION } from "../../shared/api/keys"
import type { AvanceJurado } from "../model/avance-jurados"

export const avanceKeys = {
  delEvento: (eventoId: string) => [...RAIZ_EVALUACION, "admin", "avance", eventoId] as const,
}

/** Avance por jurado del evento (resumen del admin). */
export const avanceJuradosQuery = (eventoId: string) =>
  queryOptions({
    queryKey: avanceKeys.delEvento(eventoId),
    queryFn: () => api.get<AvanceJurado[]>(`/api/eventos/${seg(eventoId)}/avance`),
  })
