import { describe, expect, it } from "vitest"
import { fichasDeJurados } from "./ficha-jurado"

const base = {
  eventos: [{ id: "e", nombre: "Noche" }],
  agrupaciones: [
    { id: "a", eventoId: "e", descalificada: false },
    { id: "b", eventoId: "e", descalificada: false },
    { id: "x", eventoId: "e", descalificada: true },
  ],
}

describe("fichasDeJurados", () => {
  it("deriva el estado de cada jurado y su última calificación vigente", () => {
    const fichas = fichasDeJurados({
      ...base,
      jurados: [
        { id: "1", nombre: "Uno", usuario: "uno" },
        { id: "2", nombre: "Dos", usuario: "dos" },
        { id: "3", nombre: "Tres", usuario: "tres" },
        { id: "4", nombre: "Cuatro", usuario: "cuatro" },
      ],
      asignaciones: ["2", "3", "4"].map((juradoId) => ({ juradoId, eventoId: "e" })),
      calificaciones: [
        { juradoId: "3", grupoId: "a", anulada: false, enviadaEl: "2027-02-05T21:00:00Z" },
        { juradoId: "3", grupoId: "b", anulada: true, enviadaEl: "2027-02-05T22:00:00Z" },
        { juradoId: "4", grupoId: "a", anulada: false, enviadaEl: "2027-02-05T21:00:00Z" },
        { juradoId: "4", grupoId: "b", anulada: false, enviadaEl: "2027-02-05T23:00:00Z" },
      ],
    })
    expect(fichas.map((f) => f.estado)).toEqual(["sin-asignar", "asignado", "calificando", "termino"])
    expect(fichas[2]).toMatchObject({ enviadas: 1, total: 2, ultima: "2027-02-05T21:00:00Z" })
    expect(fichas[3]?.ultima).toBe("2027-02-05T23:00:00Z")
  })
})
