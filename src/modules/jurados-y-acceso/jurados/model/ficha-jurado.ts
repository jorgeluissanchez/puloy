import type { Jurado } from "./jurado"

export type EstadoJurado = "sin-asignar" | "asignado" | "calificando" | "termino"

export interface FichaJurado extends Jurado {
  eventos: Array<{ id: string; nombre: string }>
  enviadas: number
  total: number
  ultima: string | null
  estado: EstadoJurado
}

interface Entrada {
  jurados: readonly Jurado[]
  eventos: ReadonlyArray<{ id: string; nombre: string }>
  asignaciones: ReadonlyArray<{ juradoId: string; eventoId: string }>
  agrupaciones: ReadonlyArray<{ id: string; eventoId: string; descalificada: boolean }>
  calificaciones: ReadonlyArray<{ juradoId: string; grupoId: string; anulada: boolean; enviadaEl: string }>
}

/** La historia de cada jurado: dónde está asignado, cuánto lleva y en qué punto va. */
export function fichasDeJurados({
  jurados,
  eventos,
  asignaciones,
  agrupaciones,
  calificaciones,
}: Entrada): FichaJurado[] {
  return jurados.map((jurado) => {
    const idsEventos = new Set(asignaciones.filter((a) => a.juradoId === jurado.id).map((a) => a.eventoId))
    const calificables = agrupaciones.filter((g) => idsEventos.has(g.eventoId) && !g.descalificada)
    const suyas = calificaciones.filter((c) => c.juradoId === jurado.id && !c.anulada)
    const vigentes = new Set(suyas.map((c) => c.grupoId))
    const enviadas = calificables.filter((g) => vigentes.has(g.id)).length
    const total = calificables.length
    const estado: EstadoJurado =
      idsEventos.size === 0
        ? "sin-asignar"
        : total > 0 && enviadas >= total
          ? "termino"
          : enviadas > 0
            ? "calificando"
            : "asignado"
    return {
      ...jurado,
      eventos: eventos.filter((e) => idsEventos.has(e.id)),
      enviadas,
      total,
      ultima:
        suyas
          .map((c) => c.enviadaEl)
          .toSorted()
          .at(-1) ?? null,
      estado,
    }
  })
}
