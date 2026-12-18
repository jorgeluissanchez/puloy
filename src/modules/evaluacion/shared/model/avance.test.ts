import { describe, expect, it } from "vitest"
import { calcularAvance, porcentaje } from "./avance"

describe("calcularAvance", () => {
  it("no cuenta las descalificadas", () => {
    const grupos = [
      { id: "a", descalificada: false },
      { id: "b", descalificada: true },
      { id: "c", descalificada: false },
    ]
    expect(calcularAvance(grupos, new Set(["a", "b"]))).toEqual({ enviadas: 1, total: 2 })
  })

  it("porcentaje entero y 0 sin agrupaciones", () => {
    expect(porcentaje({ enviadas: 1, total: 3 })).toBe(33)
    expect(porcentaje({ enviadas: 0, total: 0 })).toBe(0)
  })
})
