import { ErrorBase, type Actor, type Datos } from "@/platform/backend-simulado"
import { getRanking } from "../../ranking/mocks/get-ranking"
import type { ArgumentosReporte, DatosReporte } from "../api/dto"

const redondear2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

/** Réplica de `public.get_report_data`: solo admin; todo lo que necesitan los dos PDF. */
export function getReportData(d: Datos, actor: Actor, { p_event_id }: ArgumentosReporte): DatosReporte {
  const admin = actor.tipo === "servicio" || (actor.tipo === "perfil" && actor.perfil.role === "admin")
  if (!admin) throw new ErrorBase("not_allowed")
  const evento = d.events.find((e) => e.id === p_event_id)
  if (!evento) throw new ErrorBase("not_allowed")
  const criterios = d.criteria.toSorted((a, b) => a.sort_order - b.sort_order)
  const vigentes = (grupo: string) => d.scores.filter((s) => s.group_id === grupo && !s.annulled_at)
  return {
    event: {
      id: evento.id,
      name: evento.name,
      starts_on: evento.starts_on,
      ends_on: evento.ends_on,
      venue: evento.venue,
    },
    generated_at: new Date().toISOString(),
    criteria: criterios.map((c) => ({ id: c.id, name: c.name, weight: Number(c.weight) })),
    ranking: getRanking(d, actor, { p_event_id }),
    groups: d.groups
      .filter((g) => g.event_id === p_event_id)
      .toSorted(
        (a, b) => a.performance_night.localeCompare(b.performance_night) || a.performance_order - b.performance_order,
      )
      .map((g) => {
        const scores = vigentes(g.id)
        return {
          id: g.id,
          name: g.name,
          category_id: g.category_id,
          performance_night: g.performance_night,
          performance_order: g.performance_order,
          disqualified: g.disqualified_at !== null,
          disqualification_reason: g.disqualification_reason,
          penalties_count: scores.filter((s) => s.penalized).length,
          criteria_averages: criterios.map((c) => {
            const notas = d.score_items
              .filter((i) => i.criterion_id === c.id && scores.some((s) => s.id === i.score_id))
              .map((i) => i.value)
            return {
              criterion_id: c.id,
              average: notas.length ? redondear2(notas.reduce((a, b) => a + b, 0) / notas.length) : null,
            }
          }),
        }
      }),
    categories: d.categories
      .filter((c) => c.event_id === p_event_id)
      .toSorted((a, b) => a.sort_order - b.sort_order)
      .map((c) => ({ id: c.id, name: c.name, sort_order: c.sort_order })),
  }
}
