import { describe, expect, it } from "vitest"
import { generarPlaca, generarTrama } from "./trazos-placa"

describe("trazos de placa", () => {
  it("es determinista y distinto por semilla", () => {
    expect(generarPlaca("g-01")).toEqual(generarPlaca("g-01"))
    expect(generarPlaca("g-01").silueta).not.toBe(generarPlaca("g-02").silueta)
    expect(generarTrama("g-01", "zigzag")).toBe(generarTrama("g-01", "zigzag"))
  })

  it("mantiene inclinación y grosor en rango", () => {
    for (const id of ["a", "b", "c", "d", "e"]) {
      const p = generarPlaca(id)
      expect(Math.abs(p.inclinacion)).toBeLessThanOrEqual(2)
      expect(p.grosor).toBeGreaterThanOrEqual(2.4)
      expect(p.grosor).toBeLessThanOrEqual(4.4)
      expect(p.silueta).toMatch(/^M.*Z$/)
    }
  })

  it("cada estilo dibuja algo", () => {
    for (const e of ["zigzag", "rizos", "ondas", "cruces", "diagonales"] as const)
      expect(generarTrama("x", e)).toMatch(/^M/)
  })
})
