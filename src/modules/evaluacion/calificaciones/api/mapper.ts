import type { CalificacionAdmin } from "../model/calificacion-admin"
import type { CalificacionAdminFila, GrupoFila } from "./dto"

interface Criterio {
  id: string
  name: string
  weight: number
  sort_order: number
}

export function aCalificacionAdmin(
  fila: CalificacionAdminFila,
  grupo: GrupoFila,
  criterios: readonly Criterio[],
): CalificacionAdmin {
  const valores = new Map(fila.score_items.map((i) => [i.criterion_id, i.value]))
  return {
    id: fila.id,
    grupo: {
      id: grupo.id,
      nombre: grupo.name,
      orden: grupo.performance_order,
      noche: grupo.performance_night,
      categoria: grupo.category.name,
    },
    jurado: { id: fila.juror.id, nombre: fila.juror.full_name },
    total: fila.weighted_total,
    penalizada: fila.penalized,
    motivoPenalizacion: fila.penalty_reason,
    enviadaEl: fila.submitted_at,
    anulacion: fila.annulled_at ? { fecha: fila.annulled_at, motivo: fila.annulment_reason ?? "" } : null,
    notas: criterios
      .toSorted((a, b) => a.sort_order - b.sort_order)
      .map((c) => ({ criterio: c.name, peso: c.weight, valor: valores.get(c.id) ?? 0 })),
  }
}
