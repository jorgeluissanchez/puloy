import { describe, expect, it } from "vitest"
import { aEscritura, aEvento } from "./mapper"

describe("mapper de eventos", () => {
  it("fila → dominio, con descripción vacía si es null", () => {
    expect(
      aEvento({
        id: "e",
        name: "N",
        starts_on: "2027-02-05",
        ends_on: "2027-02-06",
        venue: "B",
        description: null,
        scoring_enabled: true,
        ranking_published: false,
      }),
    ).toEqual({
      id: "e",
      nombre: "N",
      inicio: "2027-02-05",
      fin: "2027-02-06",
      lugar: "B",
      descripcion: "",
      calificacionHabilitada: true,
      rankingPublicado: false,
    })
  })

  it("dominio → escritura, con descripción null si está vacía", () => {
    expect(aEscritura({ nombre: "N", inicio: "2027-02-05", fin: "2027-02-06", lugar: "B", descripcion: "" })).toEqual({
      name: "N",
      starts_on: "2027-02-05",
      ends_on: "2027-02-06",
      venue: "B",
      description: null,
    })
  })
})
