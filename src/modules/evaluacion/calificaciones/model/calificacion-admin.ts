import { z } from "zod"

export interface NotaCriterio {
  criterio: string
  peso: number
  valor: number
}

export interface CalificacionAdmin {
  id: string
  grupo: { id: string; nombre: string; orden: number; noche: string; categoria: string }
  jurado: { id: string; nombre: string }
  total: number
  penalizada: boolean
  motivoPenalizacion: string | null
  enviadaEl: string
  anulacion: { fecha: string; motivo: string } | null
  notas: NotaCriterio[]
}

export type EstadoFiltro = "todas" | "vigentes" | "anuladas"

export interface Filtro {
  juradoId: string
  estado: EstadoFiltro
}

export const FILTRO_INICIAL: Filtro = { juradoId: "", estado: "todas" }

/** Orden de salida (noche y luego orden) y, dentro de cada agrupación, por jurado. */
export const ordenarCalificaciones = (lista: readonly CalificacionAdmin[]) =>
  lista.toSorted(
    (a, b) =>
      a.grupo.noche.localeCompare(b.grupo.noche) ||
      a.grupo.orden - b.grupo.orden ||
      a.jurado.nombre.localeCompare(b.jurado.nombre, "es") ||
      a.enviadaEl.localeCompare(b.enviadaEl),
  )

export function filtrarCalificaciones(lista: readonly CalificacionAdmin[], filtro: Filtro) {
  return lista.filter(
    (c) =>
      (!filtro.juradoId || c.jurado.id === filtro.juradoId) &&
      (filtro.estado === "todas" || (filtro.estado === "anuladas") === (c.anulacion !== null)),
  )
}

/** Jurados que aparecen en las calificaciones, para el filtro. */
export function juradosDe(lista: readonly CalificacionAdmin[]) {
  const porId = new Map(lista.map((c) => [c.jurado.id, c.jurado.nombre]))
  return [...porId]
    .map(([valor, etiqueta]) => ({ valor, etiqueta }))
    .toSorted((a, b) => a.etiqueta.localeCompare(b.etiqueta, "es"))
}

export const esquemaAnulacion = z.object({
  motivo: z.string().trim().min(1, "Escribe el motivo de la anulación").max(300, "Máximo 300 caracteres"),
})
export type AnulacionValida = z.output<typeof esquemaAnulacion>

export interface FranjaAgrupacion {
  grupo: CalificacionAdmin["grupo"]
  calificaciones: CalificacionAdmin[]
  /** Promedio de los totales vigentes; null si todas están anuladas. */
  promedio: number | null
}

/** Una franja por agrupación, en el orden en que llegan (ya vienen en orden de salida). */
export function agruparPorAgrupacion(lista: readonly CalificacionAdmin[]): FranjaAgrupacion[] {
  const porGrupo = new Map<string, { grupo: CalificacionAdmin["grupo"]; calificaciones: CalificacionAdmin[] }>()
  for (const c of lista) {
    const franja = porGrupo.get(c.grupo.id) ?? { grupo: c.grupo, calificaciones: [] }
    franja.calificaciones.push(c)
    porGrupo.set(c.grupo.id, franja)
  }
  return [...porGrupo.values()].map(({ grupo, calificaciones }) => {
    const vigentes = calificaciones.filter((c) => c.anulacion === null)
    return {
      grupo,
      calificaciones,
      promedio: vigentes.length ? vigentes.reduce((s, c) => s + c.total, 0) / vigentes.length : null,
    }
  })
}
