import { describe, expect, it } from "vitest"
import { formatearFecha, formatearNoche } from "./fechas"

describe("fechas", () => {
  it("no corre el día por la zona horaria", () => {
    expect(formatearNoche("2027-02-05")).toMatch(/viernes, 5 de febrero/)
    expect(formatearFecha("2027-02-06")).toMatch(/6/)
  })
})
