import { queryOptions } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import { RAIZ_EVENTOS } from "../../shared/api/keys"
import type { aAgrupacion, aFicha } from "./mapper"

export const agrupacionesKeys = {
  lista: (eventoId: string) => [...RAIZ_EVENTOS, "agrupaciones", eventoId] as const,
  ficha: (grupoId: string) => [...RAIZ_EVENTOS, "agrupacion", grupoId] as const,
}

/** RF-11: por noche y orden de salida. */
export const agrupacionesQuery = (eventoId: string) =>
  queryOptions({
    queryKey: agrupacionesKeys.lista(eventoId),
    queryFn: () => api.get<ReturnType<typeof aAgrupacion>[]>(`/api/eventos/${seg(eventoId)}/agrupaciones`),
  })

export const fichaAdminQuery = (grupoId: string) =>
  queryOptions({
    queryKey: agrupacionesKeys.ficha(grupoId),
    queryFn: () => api.get<ReturnType<typeof aFicha>>(`/api/agrupaciones/${seg(grupoId)}`),
  })

/** Para leer «2 de 5» en el programa: jurados asignados al evento. */
export const juradosAsignadosQuery = (eventoId: string) =>
  queryOptions({
    queryKey: [...RAIZ_EVENTOS, "jurados-asignados", eventoId] as const,
    queryFn: async () => (await api.get<unknown[]>(`/api/eventos/${seg(eventoId)}/jurados`)).length,
  })
