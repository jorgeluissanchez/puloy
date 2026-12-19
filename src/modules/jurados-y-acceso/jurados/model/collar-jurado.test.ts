import { describe, expect, it } from "vitest"
import { collarDeJurado } from "./collar-jurado"

const agrupaciones = [
  { id: "g2", orden: 2, descalificada: false },
  { id: "g1", orden: 1, descalificada: false },
  { id: "g3", orden: 3, descalificada: true },
]

describe("collarDeJurado", () => {
  it("enciende las agrupaciones que el jurado calificó, en orden de salida", () => {
    const collar = collarDeJurado("j1", {
      agrupaciones,
      calificaciones: [
        { juradoId: "j1", grupoId: "g2", anulada: false },
        { juradoId: "j2", grupoId: "g1", anulada: false },
      ],
    })
    expect(collar).toEqual({
      cuentas: [
        { orden: 1, calificada: false },
        { orden: 2, calificada: true },
      ],
      enviadas: 1,
      total: 2,
    })
  })

  it("no cuenta las anuladas ni las descalificadas", () => {
    const collar = collarDeJurado("j1", {
      agrupaciones,
      calificaciones: [
        { juradoId: "j1", grupoId: "g1", anulada: true },
        { juradoId: "j1", grupoId: "g3", anulada: false },
      ],
    })
    expect(collar.enviadas).toBe(0)
    expect(collar.total).toBe(2)
  })
})
