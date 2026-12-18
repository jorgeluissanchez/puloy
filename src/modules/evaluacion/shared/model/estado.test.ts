import { describe, expect, it } from "vitest"
import { estadoDeAgrupacion, etiquetaDeEstado } from "./estado"

const vigente = { anulada: false }
const anulada = { anulada: true }

describe("estadoDeAgrupacion", () => {
  it("descalificada gana a todo", () => {
    expect(estadoDeAgrupacion({ descalificada: true, calificaciones: [vigente] })).toBe("descalificada")
  })

  it("con una calificación vigente está enviada", () => {
    expect(estadoDeAgrupacion({ descalificada: false, calificaciones: [anulada, vigente] })).toBe("enviada")
  })

  it("si solo hay anuladas está anulada", () => {
    expect(estadoDeAgrupacion({ descalificada: false, calificaciones: [anulada] })).toBe("anulada")
  })

  it("sin calificaciones está pendiente", () => {
    expect(estadoDeAgrupacion({ descalificada: false, calificaciones: [] })).toBe("pendiente")
  })
})

describe("etiquetaDeEstado", () => {
  it("devuelve el texto visible en español", () => {
    expect(etiquetaDeEstado("enviada")).toBe("Enviada")
  })
})
