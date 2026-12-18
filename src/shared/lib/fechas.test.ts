import { describe, expect, it } from "vitest"
import { formatearFecha, formatearNoche, formatearMomento } from "./fechas"

describe("fechas", () => {
  it("no corre el día por la zona horaria", () => {
    expect(formatearNoche("2027-02-05")).toMatch(/viernes, 5 de febrero/)
    expect(formatearFecha("2027-02-06")).toMatch(/6/)
  })
})

describe("formatearMomento", () => {
  it("muestra la hora de Barranquilla (UTC−5)", () => {
    expect(formatearMomento("2027-02-06T02:30:00Z")).toMatch(/5 de feb.*9:30/)
  })
})
