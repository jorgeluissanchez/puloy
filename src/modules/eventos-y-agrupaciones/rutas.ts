import type { Route } from "next"

/** URLs de administración. Las páginas viven en `src/app/admin/**`. */
export const rutasAdmin = {
  eventos: "/admin" as Route,
  evento: (eventoId: string) => `/admin/eventos/${eventoId}` as Route,
  agrupacion: (eventoId: string, grupoId: string) => `/admin/eventos/${eventoId}/agrupaciones/${grupoId}` as Route,
  jurados: "/admin/jurados" as Route,
}
