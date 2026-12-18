import { describe, expect, it } from "vitest"
import { aRankingPorCategoria } from "./mapper"

const fila = (cat: string, grupo: string, position: number | null) => ({
  category_id: cat,
  category_name: cat.toUpperCase(),
  category_order: 1,
  group_id: grupo,
  group_name: grupo,
  average: position === null ? null : 90 - position,
  jurors_count: 3,
  position,
  is_tie: false,
})

describe("aRankingPorCategoria", () => {
  it("agrupa por categoría conservando el orden", () => {
    const r = aRankingPorCategoria([fila("a", "g1", 1), fila("a", "g2", null), fila("b", "g3", 1)])
    expect(r.map((c) => [c.nombre, c.puestos.map((p) => p.grupoId)])).toEqual([
      ["A", ["g1", "g2"]],
      ["B", ["g3"]],
    ])
    expect(r[0]?.puestos[0]).toEqual({ grupoId: "g1", nombre: "g1", puntaje: 89, jurados: 3, puesto: 1, empate: false })
  })
})
