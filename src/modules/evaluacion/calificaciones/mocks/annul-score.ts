import { ErrorBase, type Actor, type Datos } from "@/platform/backend-simulado"
import type { ArgumentosAnular } from "../api/dto"

/** Réplica de `public.annul_score`: solo admin, con motivo, una sola vez. */
export function annulScore(d: Datos, actor: Actor, args: ArgumentosAnular): null {
  const esAdmin = actor.tipo === "servicio" || (actor.tipo === "perfil" && actor.perfil.role === "admin")
  if (!esAdmin) throw new ErrorBase("not_allowed")
  const motivo = args.p_reason?.trim() ?? ""
  if (!motivo) throw new ErrorBase("annulment_reason_required")
  const score = d.scores.find((s) => s.id === args.p_score_id && s.annulled_at === null)
  if (!score) throw new ErrorBase("score_not_active")
  score.annulled_at = new Date().toISOString()
  score.annulled_by = actor.tipo === "perfil" ? actor.perfil.id : null
  score.annulment_reason = motivo
  return null
}
