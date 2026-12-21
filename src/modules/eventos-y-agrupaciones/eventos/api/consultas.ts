import { agrupacionesQuery, juradosAsignadosQuery } from "../../agrupaciones/api/queries"
import { categoriasQuery } from "../../categorias/api/categorias"
import { eventoQuery } from "./queries"

/** Lo que leen las pantallas de este módulo: para precargarlas antes de navegar. */
export const consultasEvento = (eventoId: string) => [eventoQuery(eventoId)] as const
export const consultasPrograma = (eventoId: string) =>
  [
    eventoQuery(eventoId),
    agrupacionesQuery(eventoId),
    categoriasQuery(eventoId),
    juradosAsignadosQuery(eventoId),
  ] as const
