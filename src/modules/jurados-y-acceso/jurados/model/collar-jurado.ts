export interface Cuenta {
  orden: number
  calificada: boolean
}

export interface Collar {
  cuentas: Cuenta[]
  enviadas: number
  total: number
}

interface Entrada {
  agrupaciones: ReadonlyArray<{ id: string; orden: number; descalificada: boolean }>
  calificaciones: ReadonlyArray<{ juradoId: string; grupoId: string; anulada: boolean }>
}

/** El collar de la noche de un jurado: una cuenta por agrupación calificable, encendida si ya la calificó. */
export function collarDeJurado(juradoId: string, { agrupaciones, calificaciones }: Entrada): Collar {
  const vigentes = new Set(calificaciones.filter((c) => c.juradoId === juradoId && !c.anulada).map((c) => c.grupoId))
  const cuentas = agrupaciones
    .filter((g) => !g.descalificada)
    .toSorted((a, b) => a.orden - b.orden)
    .map((g) => ({ orden: g.orden, calificada: vigentes.has(g.id) }))
  return { cuentas, enviadas: cuentas.filter((c) => c.calificada).length, total: cuentas.length }
}
