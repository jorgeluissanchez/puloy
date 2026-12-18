import { describe, expect, it } from "vitest"
import { correoInterno, credencialesSchema } from "./credenciales"

describe("correoInterno", () => {
  it("normaliza el usuario al dominio interno", () => {
    expect(correoInterno("  ATorres ")).toBe("atorres@jurados.local")
  })
})

describe("credencialesSchema", () => {
  it("exige usuario y contraseña", () => {
    const r = credencialesSchema.safeParse({ usuario: " ", contrasena: "" })
    expect(r.error?.issues.map((i) => i.message)).toEqual(["Escribe tu usuario", "Escribe tu contraseña"])
  })
})
