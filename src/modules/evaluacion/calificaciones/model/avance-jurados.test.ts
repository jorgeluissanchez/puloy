import { describe, expect, it } from "vitest"
import { avancePorJurado } from "./avance-jurados"

const g = (id: string, orden: number, descalificada = false) => ({
  id,
  nombre: id,
  orden,
  noche: "2027-02-05",
  descalificada,
})

describe("avancePorJurado", () => {
  it("cuenta solo vigentes, ignora descalificadas y ordena por atraso", () => {
    const r = avancePorJurado({
      jurados: [
        { id: "ana", nombre: "Ana" },
        { id: "beto", nombre: "Beto" },
      ],
      agrupaciones: [g("b", 2), g("a", 1), g("x", 3, true)],
      calificaciones: [
        { grupoId: "a", juradoId: "ana", anulada: false },
        { grupoId: "b", juradoId: "ana", anulada: false },
        { grupoId: "a", juradoId: "beto", anulada: true },
      ],
    })
    expect(r.map((j) => j.id)).toEqual(["beto", "ana"])
    expect(r[0]?.avance).toEqual({ enviadas: 0, total: 2 })
    expect(r[0]?.pendientes.map((p) => p.id)).toEqual(["a", "b"])
    expect(r[1]?.pendientes).toEqual([])
  })
})
