import type { EstadoAgrupacion } from "../../shared/model/estado"

export interface AgrupacionDelJurado {
  id: string
  nombre: string
  orden: number
  noche: string
  categoria: { id: string; nombre: string; orden: number }
  estado: EstadoAgrupacion
}

/** RF-11: por noche de presentación y luego por orden de salida. */
export function ordenarPorNocheYOrden<T extends { noche: string; orden: number }>(lista: readonly T[]): T[] {
  return lista.toSorted((a, b) => a.noche.localeCompare(b.noche) || a.orden - b.orden)
}

export interface Seccion {
  clave: string
  titulo: string
  agrupaciones: AgrupacionDelJurado[]
}

export function agruparPorNoche(lista: readonly AgrupacionDelJurado[], titulo: (noche: string) => string): Seccion[] {
  const noches = [...new Set(ordenarPorNocheYOrden(lista).map((a) => a.noche))]
  return noches.map((noche) => ({
    clave: noche,
    titulo: titulo(noche),
    agrupaciones: ordenarPorNocheYOrden(lista.filter((a) => a.noche === noche)),
  }))
}

export function agruparPorCategoria(lista: readonly AgrupacionDelJurado[]): Seccion[] {
  const categorias = [...new Map(lista.map((a) => [a.categoria.id, a.categoria])).values()].toSorted(
    (a, b) => a.orden - b.orden,
  )
  return categorias.map((categoria) => ({
    clave: categoria.id,
    titulo: categoria.nombre,
    agrupaciones: ordenarPorNocheYOrden(lista.filter((a) => a.categoria.id === categoria.id)),
  }))
}

/** La próxima que el jurado debe calificar: primera pendiente o anulada en orden de salida. */
export function siguientePorCalificar(lista: readonly AgrupacionDelJurado[], excepto?: string) {
  return ordenarPorNocheYOrden(lista).find(
    (a) => a.id !== excepto && (a.estado === "pendiente" || a.estado === "anulada"),
  )
}
