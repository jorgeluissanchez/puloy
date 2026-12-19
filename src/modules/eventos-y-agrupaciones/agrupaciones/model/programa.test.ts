import { describe, expect, it } from "vitest"
import { horaEstimada, posicionAhora } from "./programa"

describe("programa de la noche", () => {
  it("estima la hora de salida por orden", () => {
    expect(horaEstimada(0)).toBe("20:00")
    expect(horaEstimada(5)).toBe("21:15")
    expect(horaEstimada(17)).toBe("00:15")
  })

  it("sitúa «ahora» solo si la noche está en curso", () => {
    expect(posicionAhora("2027-02-05", 4, { fecha: "2027-02-05", hora: "20:30" })).toBe(0.5)
    expect(posicionAhora("2027-02-05", 4, { fecha: "2027-02-06", hora: "20:30" })).toBeNull()
    expect(posicionAhora("2027-02-05", 4, { fecha: "2027-02-05", hora: "19:00" })).toBeNull()
  })
})
