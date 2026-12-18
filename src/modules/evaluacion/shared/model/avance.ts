export interface Avance {
  enviadas: number
  total: number
}

/** Avance de un jurado: agrupaciones calificables (no descalificadas) con calificación vigente suya. */
export function calcularAvance(
  agrupaciones: ReadonlyArray<{ id: string; descalificada: boolean }>,
  gruposConVigente: ReadonlySet<string>,
): Avance {
  const calificables = agrupaciones.filter((a) => !a.descalificada)
  return { total: calificables.length, enviadas: calificables.filter((a) => gruposConVigente.has(a.id)).length }
}

export const porcentaje = ({ enviadas, total }: Avance) => (total === 0 ? 0 : Math.round((enviadas / total) * 100))
