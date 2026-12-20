import type { Route } from "next"

/** URLs del módulo (lado jurado). Las páginas viven en `src/app/jurado/**`. */
export const rutasEvaluacion = {
  misEventos: "/jurado" as Route,
  /** El evento se trabaja en el inicio del jurado: collar, siguiente y todas las placas. */
  evento: (eventoId: string) => `/jurado?evento=${eventoId}` as Route,
  agrupacion: (eventoId: string, grupoId: string) => `/jurado/eventos/${eventoId}/agrupaciones/${grupoId}` as Route,
  ranking: (eventoId: string) => `/jurado/eventos/${eventoId}/ranking` as Route,
}
