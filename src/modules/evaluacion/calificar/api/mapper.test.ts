import { describe, expect, it } from "vitest"
import { aArgumentosEnviar, aCalificacion, aCriterio, aFicha } from "./mapper"

describe("aCriterio", () => {
  it("traduce la fila y convierte el peso numérico", () => {
    expect(aCriterio({ id: "c", name: "Destreza vocal", description: "Afinación", weight: 25, sort_order: 2 })).toEqual(
      {
        id: "c",
        nombre: "Destreza vocal",
        descripcion: "Afinación",
        peso: 25,
        orden: 2,
      },
    )
  })
})

describe("aFicha", () => {
  it("aplana categoría y evento", () => {
    const ficha = aFicha({
      id: "g",
      name: "Orquesta",
      performance_order: 3,
      performance_night: "2027-02-05",
      members_count: null,
      disqualified_at: "2027-02-05T22:00:00Z",
      disqualification_reason: "Excedió el tiempo",
      category: { name: "Salsa" },
      event: { id: "e", name: "Noche de Orquestas", scoring_enabled: true },
    })
    expect(ficha).toMatchObject({
      nombre: "Orquesta",
      orden: 3,
      noche: "2027-02-05",
      categoria: "Salsa",
      descalificada: true,
      motivoDescalificacion: "Excedió el tiempo",
      evento: { id: "e", nombre: "Noche de Orquestas", calificacionHabilitada: true },
    })
  })
})

describe("aCalificacion", () => {
  it("convierte los ítems en un mapa de notas", () => {
    const c = aCalificacion({
      id: "s",
      weighted_total: 78.33,
      penalized: false,
      penalty_reason: null,
      submitted_at: "2027-02-05T23:00:00Z",
      annulled_at: null,
      annulment_reason: null,
      score_items: [{ criterion_id: "a", value: 7 }],
    })
    expect(c).toMatchObject({
      total: 78.33,
      anulada: false,
      notas: { a: 7 },
      enviadaEn: new Date("2027-02-05T23:00:00Z"),
    })
  })
})

describe("aArgumentosEnviar", () => {
  it("manda motivo null si no hay penalización y recorta el texto", () => {
    expect(aArgumentosEnviar("g", { notas: { a: 1 }, penalizada: false, motivo: "x" })).toEqual({
      p_group_id: "g",
      p_values: { a: 1 },
      p_penalized: false,
      p_penalty_reason: null,
    })
    expect(aArgumentosEnviar("g", { notas: { a: 1 }, penalizada: true, motivo: "  tarde " }).p_penalty_reason).toBe(
      "tarde",
    )
  })
})
