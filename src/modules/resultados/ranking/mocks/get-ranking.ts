import { ErrorBase, type Actor, type Datos } from "@/platform/backend-simulado"
import type { ArgumentosRanking, FilaRanking } from "../api/dto"

const redondear2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

const esAdmin = (actor: Actor) =>
  actor.tipo === "servicio" || (actor.tipo === "perfil" && actor.perfil.role === "admin")

/** Réplica de `public.get_ranking`: promedio de vigentes por agrupación, `rank()` por categoría, ambas noches. */
export function getRanking(d: Datos, actor: Actor, { p_event_id }: ArgumentosRanking): FilaRanking[] {
  const admin = esAdmin(actor)
  if (!admin) {
    const yo = actor.tipo === "perfil" ? actor.perfil.id : null
    if (!d.event_jurors.some((a) => a.event_id === p_event_id && a.juror_id === yo)) throw new ErrorBase("not_assigned")
    if (!d.events.find((e) => e.id === p_event_id)?.ranking_published) throw new ErrorBase("ranking_not_published")
  }
  const promedios = d.groups
    .filter((g) => g.event_id === p_event_id && !g.disqualified_at)
    .map((g) => {
      const categoria = d.categories.find((c) => c.id === g.category_id)
      const totales = d.scores.filter((s) => s.group_id === g.id && !s.annulled_at).map((s) => Number(s.weighted_total))
      return {
        category_id: g.category_id,
        category_name: categoria?.name ?? "",
        category_order: categoria?.sort_order ?? 0,
        group_id: g.id,
        group_name: g.name,
        average: totales.length ? redondear2(totales.reduce((a, b) => a + b, 0) / totales.length) : null,
        jurors_count: totales.length,
      }
    })
  return promedios
    .map((p) => {
      const rivales = promedios.filter((o) => o.category_id === p.category_id && o.average !== null)
      const position = p.average === null ? null : rivales.filter((o) => (o.average ?? 0) > (p.average ?? 0)).length + 1
      const is_tie = p.average !== null && rivales.filter((o) => o.average === p.average).length > 1
      return { ...p, jurors_count: admin ? p.jurors_count : null, position, is_tie }
    })
    .toSorted(
      (a, b) =>
        a.category_order - b.category_order ||
        (a.position ?? Infinity) - (b.position ?? Infinity) ||
        a.group_name.localeCompare(b.group_name),
    )
}
