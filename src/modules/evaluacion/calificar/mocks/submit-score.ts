import { ErrorBase, type Actor, type Datos } from "@/platform/backend-simulado"
import type { ArgumentosEnviar } from "../api/dto"

/** Réplica de `public.submit_score` (misma validación, orden y códigos). Ver pgTAP en supabase/tests. */
export function submitScore(d: Datos, actor: Actor, args: ArgumentosEnviar): string {
  if (actor.tipo !== "perfil" || actor.perfil.role !== "juror") throw new ErrorBase("not_allowed")
  const juror = actor.perfil.id
  const grupo = d.groups.find((g) => g.id === args.p_group_id)
  if (!grupo || !d.event_jurors.some((a) => a.event_id === grupo.event_id && a.juror_id === juror)) {
    throw new ErrorBase("not_assigned")
  }
  const evento = d.events.find((e) => e.id === grupo.event_id)
  if (!evento?.scoring_enabled) throw new ErrorBase("scoring_disabled")
  if (grupo.disqualified_at) throw new ErrorBase("group_disqualified")
  if (d.scores.some((s) => s.group_id === grupo.id && s.juror_id === juror && s.annulled_at === null)) {
    throw new ErrorBase("already_scored")
  }
  const valores = args.p_values ?? {}
  const completos = Object.keys(valores).length === d.criteria.length && d.criteria.every((c) => c.id in valores)
  const validos = Object.values(valores).every((v) => Number.isInteger(v) && v >= 0 && v <= 9)
  if (!completos || !validos) throw new ErrorBase("invalid_values")
  if (args.p_penalized && !args.p_penalty_reason?.trim()) throw new ErrorBase("penalty_reason_required")

  const suma = d.criteria.reduce((t, c) => t + (valores[c.id] ?? 0) * c.weight, 0)
  const id = crypto.randomUUID()
  d.scores.push({
    id,
    group_id: grupo.id,
    juror_id: juror,
    weighted_total: Math.round((suma / 9 + Number.EPSILON) * 100) / 100,
    penalized: args.p_penalized,
    penalty_reason: args.p_penalized ? (args.p_penalty_reason?.trim() ?? null) : null,
    submitted_at: new Date().toISOString(),
    annulled_at: null,
    annulled_by: null,
    annulment_reason: null,
  })
  d.score_items.push(...d.criteria.map((c) => ({ score_id: id, criterion_id: c.id, value: valores[c.id] ?? 0 })))
  return id
}
