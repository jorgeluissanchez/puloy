import { PanelCalificaciones } from "@/modules/evaluacion"
import { PanelRanking, PanelReportes } from "@/modules/resultados"
import { PanelJuradosEvento } from "@/modules/jurados-y-acceso"
import { PanelAgrupaciones, PanelCategorias, type Pestana } from "@/modules/eventos-y-agrupaciones"

/** Pestañas del evento: cada módulo aporta su panel; aquí solo se componen. */
export function pestanasEvento(eventoId: string): Pestana[] {
  return [
    { valor: "categorias", titulo: "Categorías", contenido: <PanelCategorias eventoId={eventoId} /> },
    { valor: "agrupaciones", titulo: "Agrupaciones", contenido: <PanelAgrupaciones eventoId={eventoId} /> },
    { valor: "jurados", titulo: "Jurados", contenido: <PanelJuradosEvento eventoId={eventoId} /> },
    { valor: "calificaciones", titulo: "Calificaciones", contenido: <PanelCalificaciones eventoId={eventoId} /> },
    { valor: "ranking", titulo: "Ranking", contenido: <PanelRanking eventoId={eventoId} /> },
    { valor: "reportes", titulo: "Reportes", contenido: <PanelReportes eventoId={eventoId} /> },
  ]
}
