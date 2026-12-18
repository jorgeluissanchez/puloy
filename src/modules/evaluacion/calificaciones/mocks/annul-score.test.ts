import { beforeEach, describe, expect, it } from "vitest"
import { crearSemilla, type Actor, type Datos } from "@/platform/backend-simulado"
import { annulScore } from "./annul-score"

let d: Datos
const como = (rol: "admin" | "juror"): Actor => {
  const perfil = d.profiles.find((p) => p.role === rol)
  if (!perfil) throw new Error(rol)
  return { tipo: "perfil", perfil }
}
const vigente = () => {
  const s = d.scores.find((x) => x.annulled_at === null)
  if (!s) throw new Error("sin calificaciones")
  return s
}

beforeEach(() => {
  d = crearSemilla()
})

describe("annul_score (simulado)", () => {
  it("el admin anula con motivo y queda registrado quién y cuándo", () => {
    const s = vigente()
    annulScore(d, como("admin"), { p_score_id: s.id, p_reason: "  Error de digitación  " })
    expect(s).toMatchObject({ annulment_reason: "Error de digitación", annulled_by: expect.any(String) })
    expect(s.annulled_at).not.toBeNull()
  })

  it("un jurado no puede anular", () => {
    expect(() => annulScore(d, como("juror"), { p_score_id: vigente().id, p_reason: "x" })).toThrow("not_allowed")
  })

  it("exige motivo", () => {
    expect(() => annulScore(d, como("admin"), { p_score_id: vigente().id, p_reason: "  " })).toThrow(
      "annulment_reason_required",
    )
  })

  it("no anula dos veces ni una que no existe", () => {
    const s = vigente()
    annulScore(d, como("admin"), { p_score_id: s.id, p_reason: "uno" })
    expect(() => annulScore(d, como("admin"), { p_score_id: s.id, p_reason: "dos" })).toThrow("score_not_active")
    expect(() => annulScore(d, como("admin"), { p_score_id: "nada", p_reason: "x" })).toThrow("score_not_active")
  })

  it("tras anular, el jurado puede volver a calificar esa agrupación (índice parcial)", () => {
    const s = vigente()
    annulScore(d, como("admin"), { p_score_id: s.id, p_reason: "uno" })
    expect(
      d.scores.filter((x) => x.group_id === s.group_id && x.juror_id === s.juror_id && !x.annulled_at),
    ).toHaveLength(0)
  })
})
