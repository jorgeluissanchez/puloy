import { describe, expect, it } from "vitest"
import { cuentaRegresiva } from "./cuenta-regresiva"

describe("cuentaRegresiva", () => {
  it("cuenta días, nombra la noche y lo pasado", () => {
    expect(cuentaRegresiva("2027-02-05", "2027-02-06", "2027-01-26")).toBe("Faltan 10 días")
    expect(cuentaRegresiva("2027-02-05", "2027-02-06", "2027-02-04")).toBe("Falta 1 día")
    expect(cuentaRegresiva("2027-02-05", "2027-02-06", "2027-02-06")).toBe("Es esta noche")
    expect(cuentaRegresiva("2027-02-05", "2027-02-06", "2027-02-07")).toBe("Ya pasó")
  })
})
