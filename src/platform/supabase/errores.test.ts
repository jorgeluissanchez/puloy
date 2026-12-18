import { describe, expect, it } from "vitest"
import { mensajeDeError } from "./errores"

describe("mensajeDeError", () => {
  it("traduce el código que lanzan las funciones de la base", () => {
    expect(mensajeDeError({ message: "already_scored" })).toBe("Ya enviaste una calificación para esta agrupación.")
    expect(mensajeDeError({ message: "scoring_disabled" })).toBe("La calificación de este evento está cerrada.")
  })

  it("un error desconocido da un mensaje genérico", () => {
    expect(mensajeDeError(new Error("fetch failed"))).toBe("No se pudo completar la acción. Inténtalo de nuevo.")
  })
})
