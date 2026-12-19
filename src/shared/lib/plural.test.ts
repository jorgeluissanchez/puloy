import { describe, expect, it } from "vitest"
import { plural } from "./plural"

describe("plural", () => {
  it("concuerda con el número", () => {
    expect(plural(1, "calificación", "calificaciones")).toBe("1 calificación")
    expect(plural(0, "calificación", "calificaciones")).toBe("0 calificaciones")
    expect(plural(2, "agrupación", "agrupaciones")).toBe("2 agrupaciones")
  })
})
