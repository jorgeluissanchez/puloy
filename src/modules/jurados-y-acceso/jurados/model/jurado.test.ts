import { describe, expect, it } from "vitest"
import { esquemaJurado, generarContrasena, generarUsuario, normalizar } from "./jurado"

describe("generarUsuario", () => {
  it("usa la inicial del nombre y el primer apellido, en minúsculas y sin tildes ni ñ", () => {
    expect(generarUsuario("Ána Lucía", "Peñaranda Gómez", [])).toBe("apenaranda")
  })

  it("numera si el usuario ya existe", () => {
    expect(generarUsuario("Ana", "Torres", ["atorres"])).toBe("atorres2")
    expect(generarUsuario("Andrés", "Torres", ["atorres", "atorres2"])).toBe("atorres3")
  })

  it("toma el primer apellido completo aunque sea compuesto", () => {
    expect(generarUsuario("Óscar", "De la Hoz Pérez", [])).toBe("odelahoz")
  })
})

describe("normalizar", () => {
  it("deja solo letras y números ASCII", () => {
    expect(normalizar("Muñoz-Ñáñez O'Neil")).toBe("munoznanezoneil")
  })
})

describe("generarContrasena", () => {
  it("tiene 12 caracteres con mayúscula, minúscula y número, sin caracteres confusos", () => {
    for (let i = 0; i < 50; i++) {
      const c = generarContrasena()
      expect(c).toHaveLength(12)
      expect(c).toMatch(/[A-Z]/)
      expect(c).toMatch(/[a-z]/)
      expect(c).toMatch(/[0-9]/)
      expect(c).not.toMatch(/[0O1lI]/)
    }
  })

  it("no se repite", () => {
    expect(new Set(Array.from({ length: 20 }, generarContrasena)).size).toBe(20)
  })
})

describe("esquemaJurado", () => {
  it("exige nombres y apellidos", () => {
    const r = esquemaJurado.safeParse({ nombres: " ", apellidos: "" })
    expect(r.success).toBe(false)
  })
})
