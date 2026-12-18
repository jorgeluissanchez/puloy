import { beforeEach, describe, expect, it } from "vitest"
import { crearSemilla, type Actor, type Datos } from "@/platform/backend-simulado"
import { getReportData } from "./get-report-data"

let d: Datos
const como = (rol: "admin" | "juror"): Actor => {
  const perfil = d.profiles.find((p) => p.role === rol)
  if (!perfil) throw new Error(rol)
  return { tipo: "perfil", perfil }
}

beforeEach(() => {
  d = crearSemilla()
})

describe("get_report_data (simulado)", () => {
  it("solo el admin", () => {
    expect(() => getReportData(d, como("juror"), { p_event_id: "e-2027" })).toThrow("not_allowed")
  })

  it("trae evento, criterios, ranking con jurados, categorías y todas las agrupaciones en orden de salida", () => {
    const r = getReportData(d, como("admin"), { p_event_id: "e-2027" })
    expect(r.event.name).toBe("Noche de Orquestas 2027")
    expect(r.criteria.map((c) => c.weight)).toEqual([25, 25, 20, 15, 15])
    expect(r.categories).toHaveLength(5)
    expect(r.groups).toHaveLength(20)
    expect(r.groups.find((g) => g.id === "g-09")).toMatchObject({ disqualified: true })
    expect(r.ranking.some((f) => f.jurors_count !== null)).toBe(true)
  })

  it("promedia cada criterio solo con las vigentes y cuenta penalizaciones", () => {
    const r = getReportData(d, como("admin"), { p_event_id: "e-2027" })
    const g01 = r.groups.find((g) => g.id === "g-01")
    expect(g01?.criteria_averages[0]?.average).toBe(7.5)
    const g04 = r.groups.find((g) => g.id === "g-04")
    expect(g04?.criteria_averages.every((c) => c.average === null)).toBe(true)
  })
})
