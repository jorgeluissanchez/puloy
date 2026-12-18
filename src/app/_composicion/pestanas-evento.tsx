import { PanelAgrupaciones, PanelCategorias, type Pestana } from "@/modules/eventos-y-agrupaciones"

/** Pestañas del evento: cada módulo aporta su panel; aquí solo se componen. */
export function pestanasEvento(eventoId: string): Pestana[] {
  return [
    { valor: "categorias", titulo: "Categorías", contenido: <PanelCategorias eventoId={eventoId} /> },
    { valor: "agrupaciones", titulo: "Agrupaciones", contenido: <PanelAgrupaciones eventoId={eventoId} /> },
  ]
}
