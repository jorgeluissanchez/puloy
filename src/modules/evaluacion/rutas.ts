import type { Route } from "next"

/** URLs del módulo (lado jurado). Las páginas viven en `src/app/jurado/**`. */
export const rutasEvaluacion = {
  misEventos: "/jurado" as Route,
  evento: (eventoId: string) => `/jurado/eventos/${eventoId}` as Route,
  agrupacion: (eventoId: string, grupoId: string) => `/jurado/eventos/${eventoId}/agrupaciones/${grupoId}` as Route,
  ranking: (eventoId: string) => `/jurado/eventos/${eventoId}/ranking` as Route,
}
