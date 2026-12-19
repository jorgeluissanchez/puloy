import { calcularAvance, type Avance } from "../../shared/model/avance"

export interface AvanceJurado {
  id: string
  nombre: string
  avance: Avance
  pendientes: Array<{ id: string; nombre: string; orden: number }>
}

interface Entrada {
  jurados: ReadonlyArray<{ id: string; nombre: string }>
  agrupaciones: ReadonlyArray<{ id: string; nombre: string; orden: number; noche: string; descalificada: boolean }>
  calificaciones: ReadonlyArray<{ grupoId: string; juradoId: string; anulada: boolean }>
}

/** Avance de cada jurado asignado y lo que le falta, en orden de salida; los más atrasados primero. */
export function avancePorJurado({ jurados, agrupaciones, calificaciones }: Entrada): AvanceJurado[] {
  const enOrden = agrupaciones.toSorted((a, b) => a.noche.localeCompare(b.noche) || a.orden - b.orden)
  return jurados
    .map((jurado) => {
      const vigentes = new Set(
        calificaciones.filter((c) => c.juradoId === jurado.id && !c.anulada).map((c) => c.grupoId),
      )
      return {
        id: jurado.id,
        nombre: jurado.nombre,
        avance: calcularAvance(enOrden, vigentes),
        pendientes: enOrden
          .filter((a) => !a.descalificada && !vigentes.has(a.id))
          .map(({ id, nombre, orden }) => ({ id, nombre, orden })),
      }
    })
    .toSorted((a, b) => a.avance.enviadas - b.avance.enviadas || a.nombre.localeCompare(b.nombre, "es"))
}
