import { describe, expect, it } from "vitest"
import { formatearFecha, formatearNoche, formatearMomento, formatearRangoCorto } from "./fechas"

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

describe("formatearRangoCorto", () => {
  it("día y mes, sin año", () => {
    expect(formatearRangoCorto("2027-02-05", "2027-02-06")).toBe("5–6 feb")
    expect(formatearRangoCorto("2027-02-05", "2027-02-05")).toBe("5 feb")
    expect(formatearRangoCorto("2027-01-31", "2027-02-02")).toBe("31 ene – 2 feb")
  })
})
