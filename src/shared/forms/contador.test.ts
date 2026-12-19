import { describe, expect, it } from "vitest"
import { estadoContador } from "./campos"

describe("estadoContador", () => {
  it("normal, cerca desde 130 y tope en 150", () => {
    expect(estadoContador(23, 150)).toBe("normal")
    expect(estadoContador(130, 150)).toBe("cerca")
    expect(estadoContador(150, 150)).toBe("tope")
  })
})
