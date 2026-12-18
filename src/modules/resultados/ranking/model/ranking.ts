export interface Puesto {
  grupoId: string
  nombre: string
  puntaje: number | null
  jurados: number | null
  puesto: number | null
  empate: boolean
}

export interface RankingCategoria {
  id: string
  nombre: string
  puestos: Puesto[]
}

const formato = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Siempre 2 decimales: así se lee en el acta. Sin calificaciones: «—». */
export const formatearPuntaje = (puntaje: number | null) => (puntaje === null ? "—" : formato.format(puntaje))

export function etiquetaPuesto(p: Pick<Puesto, "puesto" | "empate">) {
  if (p.puesto === null) return "Sin calificar"
  return p.empate ? `${p.puesto}.º (empate)` : `${p.puesto}.º`
}

/** Ganadoras de una categoría: todas las que comparten el puesto 1. */
export const ganadoras = (categoria: RankingCategoria) => categoria.puestos.filter((p) => p.puesto === 1)
