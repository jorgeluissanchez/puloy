import { beforeEach, describe, expect, it } from "vitest"
import { crearSemilla, type Actor, type Datos } from "@/platform/backend-simulado"
import { getRanking } from "./get-ranking"

let d: Datos
const perfil = (usuario: string): Actor => {
  const p = d.profiles.find((x) => x.username === usuario || (usuario === "admin" && x.role === "admin"))
  if (!p) throw new Error(usuario)
  return { tipo: "perfil", perfil: p }
}
const puntuar = (grupo: string, total: number, juror = "00000000-0000-4000-8000-000000000004") =>
  d.scores.push({
    id: crypto.randomUUID(),
    group_id: grupo,
    juror_id: juror,
    weighted_total: total,
    penalized: false,
    penalty_reason: null,
    submitted_at: new Date().toISOString(),
    annulled_at: null,
    annulled_by: null,
    annulment_reason: null,
  })

beforeEach(() => {
  d = crearSemilla()
})

describe("get_ranking (simulado)", () => {
  it("promedia solo las vigentes, excluye descalificadas y ordena por categoría y puesto", () => {
    const filas = getRanking(d, perfil("admin"), { p_event_id: "e-2027" })
    expect(filas.some((f) => f.group_id === "g-09")).toBe(false)
    expect(filas.some((f) => f.group_id === "g-04" && f.average !== null)).toBe(false)
    const ordenes = filas.map((f) => f.category_order)
    expect(ordenes).toEqual(ordenes.toSorted((a, b) => a - b))
    const conNota = filas.find((f) => f.average !== null)
    expect(conNota?.jurors_count).toBeGreaterThan(0)
    expect(conNota?.position).toBe(1)
  })

  it("los empates comparten puesto y el siguiente salta (1, 1, 3)", () => {
    const categoria = d.groups.find((g) => g.id === "g-01")?.category_id
    const grupos = d.groups.filter((g) => g.category_id === categoria && !g.disqualified_at).map((g) => g.id)
    d.scores = d.scores.filter((s) => !grupos.includes(s.group_id))
    const [a, b, c] = grupos
    puntuar(a ?? "", 90)
    puntuar(b ?? "", 90)
    puntuar(c ?? "", 80)
    const filas = getRanking(d, perfil("admin"), { p_event_id: "e-2027" }).filter((f) => f.category_id === categoria)
    expect(filas.slice(0, 3).map((f) => [f.position, f.is_tie])).toEqual([
      [1, true],
      [1, true],
      [3, false],
    ])
  })

  it("redondea el promedio a 2 decimales", () => {
    d.scores = d.scores.filter((s) => s.group_id !== "g-01")
    puntuar("g-01", 80)
    puntuar("g-01", 81, "00000000-0000-4000-8000-000000000005")
    puntuar("g-01", 81.33, "00000000-0000-4000-8000-000000000003")
    expect(getRanking(d, perfil("admin"), { p_event_id: "e-2027" }).find((f) => f.group_id === "g-01")?.average).toBe(
      80.78,
    )
  })

  it("al jurado: error si no está publicado; publicado, sin número de jurados", () => {
    expect(() => getRanking(d, perfil("atorres"), { p_event_id: "e-2027" })).toThrow("ranking_not_published")
    d.events.forEach((e) => (e.ranking_published = true))
    const filas = getRanking(d, perfil("atorres"), { p_event_id: "e-2027" })
    expect(filas.every((f) => f.jurors_count === null)).toBe(true)
  })

  it("un jurado no asignado no lo ve", () => {
    d.events.forEach((e) => (e.ranking_published = true))
    d.event_jurors = d.event_jurors.filter((a) => a.juror_id !== "00000000-0000-4000-8000-000000000001")
    expect(() => getRanking(d, perfil("atorres"), { p_event_id: "e-2027" })).toThrow("not_assigned")
  })
})
