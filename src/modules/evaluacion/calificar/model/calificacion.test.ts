import { describe, expect, it } from "vitest"
import { crearEsquemaCalificacion, puedeCalificar } from "./calificacion"

const criterios = [
  { id: "a", nombre: "A", descripcion: "", peso: 60, orden: 1 },
  { id: "b", nombre: "B", descripcion: "", peso: 40, orden: 2 },
]
const esquema = crearEsquemaCalificacion(criterios)

describe("crearEsquemaCalificacion", () => {
  it("acepta notas enteras de 0 a 9 sin penalización", () => {
    expect(esquema.safeParse({ notas: { a: 0, b: 9 }, penalizada: false, motivo: "" }).success).toBe(true)
  })

  it("rechaza una nota faltante con mensaje por criterio", () => {
    const r = esquema.safeParse({ notas: { a: 5, b: null }, penalizada: false, motivo: "" })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0]).toMatchObject({ path: ["notas", "b"], message: "Elige una nota para B" })
  })

  it("rechaza notas fuera de rango o con decimales", () => {
    expect(esquema.safeParse({ notas: { a: 10, b: 1 }, penalizada: false, motivo: "" }).success).toBe(false)
    expect(esquema.safeParse({ notas: { a: 2.5, b: 1 }, penalizada: false, motivo: "" }).success).toBe(false)
  })

  it("exige motivo si se penaliza", () => {
    const r = esquema.safeParse({ notas: { a: 1, b: 1 }, penalizada: true, motivo: "   " })
    expect(r.error?.issues[0]).toMatchObject({ path: ["motivo"], message: "Escribe el motivo de la penalización" })
  })
})

describe("puedeCalificar", () => {
  it("solo si la calificación está habilitada y no hay una vigente", () => {
    expect(puedeCalificar({ calificacionHabilitada: true, estado: "pendiente" })).toEqual({ puede: true })
    expect(puedeCalificar({ calificacionHabilitada: true, estado: "anulada" })).toEqual({ puede: true })
    expect(puedeCalificar({ calificacionHabilitada: false, estado: "pendiente" })).toEqual({
      puede: false,
      motivo: "La calificación de este evento está cerrada.",
    })
    expect(puedeCalificar({ calificacionHabilitada: true, estado: "enviada" }).puede).toBe(false)
    expect(puedeCalificar({ calificacionHabilitada: true, estado: "descalificada" }).puede).toBe(false)
  })
})
