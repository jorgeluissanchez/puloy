import type { CalificacionValida } from "../model/calificacion"
import type { Calificacion, FichaAgrupacion } from "../model/ficha"
import type { Criterio } from "../model/puntaje"
import type { ArgumentosEnviar, CalificacionFila, CriterioFila, FichaFila } from "./dto"

export const aCriterio = (fila: CriterioFila): Criterio => ({
  id: fila.id,
  nombre: fila.name,
  descripcion: fila.description,
  peso: fila.weight,
  orden: fila.sort_order,
})

export const aFicha = (fila: FichaFila): FichaAgrupacion => ({
  id: fila.id,
  nombre: fila.name,
  orden: fila.performance_order,
  noche: fila.performance_night,
  integrantes: fila.members_count,
  categoria: fila.category.name,
  descalificada: fila.disqualified_at !== null,
  motivoDescalificacion: fila.disqualification_reason,
  evento: { id: fila.event.id, nombre: fila.event.name, calificacionHabilitada: fila.event.scoring_enabled },
})

export const aCalificacion = (fila: CalificacionFila): Calificacion => ({
  id: fila.id,
  total: fila.weighted_total,
  penalizada: fila.penalized,
  motivoPenalizacion: fila.penalty_reason,
  enviadaEn: new Date(fila.submitted_at),
  anulada: fila.annulled_at !== null,
  motivoAnulacion: fila.annulment_reason,
  notas: Object.fromEntries(fila.score_items.map((item) => [item.criterion_id, item.value])),
})

export const aArgumentosEnviar = (grupoId: string, valores: CalificacionValida): ArgumentosEnviar => ({
  p_group_id: grupoId,
  p_values: valores.notas,
  p_penalized: valores.penalizada,
  p_penalty_reason: valores.penalizada ? valores.motivo.trim() : null,
})
