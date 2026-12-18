import { formatearFecha, formatearMomento } from "@/shared/lib/fechas"
import type { EntradaReporte } from "../model/reporte"
import type { DatosReporte } from "./dto"

export function aEntradaReporte(d: DatosReporte): EntradaReporte {
  const fechas =
    d.event.starts_on === d.event.ends_on
      ? formatearFecha(d.event.starts_on)
      : `${formatearFecha(d.event.starts_on)} – ${formatearFecha(d.event.ends_on)}`
  return {
    evento: { nombre: d.event.name, fechas, lugar: d.event.venue },
    generado: formatearMomento(d.generated_at),
    criterios: d.criteria.map((c) => ({ id: c.id, nombre: c.name, peso: c.weight })),
    categorias: d.categories.toSorted((a, b) => a.sort_order - b.sort_order).map((c) => ({ id: c.id, nombre: c.name })),
    ranking: d.ranking.map((r) => ({
      categoriaId: r.category_id,
      grupoId: r.group_id,
      puntaje: r.average,
      puesto: r.position,
      empate: r.is_tie,
    })),
    grupos: d.groups.map((g) => ({
      id: g.id,
      nombre: g.name,
      categoriaId: g.category_id,
      descalificada: g.disqualified,
      motivo: g.disqualification_reason,
      penalizaciones: g.penalties_count,
      promedios: Object.fromEntries(g.criteria_averages.map((c) => [c.criterion_id, c.average])),
    })),
  }
}
