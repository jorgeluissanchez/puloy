import type { Route } from "next"

/** URLs de administración. Las páginas viven en `src/app/admin/**`. */
export const rutasAdmin = {
  eventos: "/admin" as Route,
  evento: (eventoId: string) => `/admin/eventos/${eventoId}` as Route,
  programa: (eventoId: string) => `/admin/eventos/${eventoId}/programa` as Route,
  juradosEvento: (eventoId: string) => `/admin/eventos/${eventoId}/jurados` as Route,
  calificaciones: (eventoId: string) => `/admin/eventos/${eventoId}/calificaciones` as Route,
  resultados: (eventoId: string) => `/admin/eventos/${eventoId}/resultados` as Route,
  agrupacion: (eventoId: string, grupoId: string) => `/admin/eventos/${eventoId}/agrupaciones/${grupoId}` as Route,
  jurados: "/admin/jurados" as Route,
}
