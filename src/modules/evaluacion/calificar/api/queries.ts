import { queryOptions } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import type { FichaAgrupacion } from "../model/ficha"
import type { Criterio } from "../model/puntaje"
import { calificacionFilaSchema } from "./dto"
import { calificarKeys } from "./keys"
import { aCalificacion } from "./mapper"

export const criteriosQuery = () =>
  queryOptions({
    queryKey: calificarKeys.criterios(),
    staleTime: Number.POSITIVE_INFINITY,
    queryFn: () => api.get<Criterio[]>("/api/criterios"),
  })

export const fichaQuery = (grupoId: string) =>
  queryOptions({
    queryKey: calificarKeys.ficha(grupoId),
    queryFn: () => api.get<FichaAgrupacion>(`/api/calificar/${seg(grupoId)}`),
  })

/** El jurado solo ve las suyas. */
export const calificacionesQuery = (grupoId: string) =>
  queryOptions({
    queryKey: calificarKeys.calificaciones(grupoId),
    queryFn: async () =>
      calificacionFilaSchema
        .array()
        .parse(await api.get<unknown>(`/api/calificar/${seg(grupoId)}/calificaciones`))
        .map(aCalificacion),
  })
