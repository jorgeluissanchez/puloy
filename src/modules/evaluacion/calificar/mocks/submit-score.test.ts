import { beforeEach, describe, expect, it } from "vitest"
import { crearSemilla, type Actor, type Datos } from "@/platform/backend-simulado"
import { submitScore } from "./submit-score"

let d: Datos
const comoJurado = (id: string): Actor => {
  const perfil = d.profiles.find((p) => p.id === id)
  if (!perfil) throw new Error("perfil")
  return { tipo: "perfil", perfil }
}
const notas = (v: number) => Object.fromEntries(d.criteria.map((c) => [c.id, v]))
const args = (grupo: string, valor = 9) => ({
  p_group_id: grupo,
  p_values: notas(valor),
  p_penalized: false,
  p_penalty_reason: null,
})

beforeEach(() => {
  d = crearSemilla()
})

describe("submit_score (simulado)", () => {
  it("guarda el total ponderado redondeado a 2 decimales", () => {
    const id = submitScore(d, comoJurado("00000000-0000-4000-8000-000000000001"), args("g-02", 9))
    expect(d.scores.find((s) => s.id === id)?.weighted_total).toBe(100)
    expect(d.score_items.filter((i) => i.score_id === id)).toHaveLength(5)
  })

  it("rechaza al admin", () => {
    const admin = d.profiles.find((p) => p.role === "admin")
    if (!admin) throw new Error("admin")
    expect(() => submitScore(d, { tipo: "perfil", perfil: admin }, args("g-02"))).toThrow("not_allowed")
  })

  it("rechaza si la calificación está cerrada", () => {
    d.events.forEach((e) => (e.scoring_enabled = false))
    expect(() => submitScore(d, comoJurado("00000000-0000-4000-8000-000000000001"), args("g-02"))).toThrow(
      "scoring_disabled",
    )
  })

  it("rechaza agrupaciones descalificadas", () => {
    expect(() => submitScore(d, comoJurado("00000000-0000-4000-8000-000000000001"), args("g-09"))).toThrow(
      "group_disqualified",
    )
  })

  it("una sola vigente por jurado y agrupación", () => {
    expect(() => submitScore(d, comoJurado("00000000-0000-4000-8000-000000000002"), args("g-01"))).toThrow(
      "already_scored",
    )
  })

  it("permite volver a calificar si la anterior fue anulada", () => {
    expect(() => submitScore(d, comoJurado("00000000-0000-4000-8000-000000000001"), args("g-04"))).not.toThrow()
  })

  it("exige 5 notas enteras entre 0 y 9", () => {
    expect(() => submitScore(d, comoJurado("00000000-0000-4000-8000-000000000001"), args("g-02", 10))).toThrow(
      "invalid_values",
    )
    expect(() =>
      submitScore(d, comoJurado("00000000-0000-4000-8000-000000000001"), { ...args("g-02"), p_values: {} }),
    ).toThrow("invalid_values")
  })

  it("exige motivo si penaliza", () => {
    expect(() =>
      submitScore(d, comoJurado("00000000-0000-4000-8000-000000000001"), {
        ...args("g-02"),
        p_penalized: true,
        p_penalty_reason: " ",
      }),
    ).toThrow("penalty_reason_required")
  })

  it("rechaza a un jurado no asignado", () => {
    d.event_jurors = d.event_jurors.filter((a) => a.juror_id !== "00000000-0000-4000-8000-000000000001")
    expect(() => submitScore(d, comoJurado("00000000-0000-4000-8000-000000000001"), args("g-02"))).toThrow(
      "not_assigned",
    )
  })
})
