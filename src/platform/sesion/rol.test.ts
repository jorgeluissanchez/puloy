import { describe, expect, it } from "vitest"
import { decidirAcceso } from "./rol"

describe("decidirAcceso", () => {
  it("sin sesión, las zonas privadas llevan al login", () => {
    expect(decidirAcceso("/admin", null)).toEqual({ tipo: "redirigir", a: "/login" })
    expect(decidirAcceso("/jurado/eventos/1", null)).toEqual({ tipo: "redirigir", a: "/login" })
    expect(decidirAcceso("/", null)).toEqual({ tipo: "redirigir", a: "/login" })
    expect(decidirAcceso("/login", null)).toEqual({ tipo: "pasar" })
  })

  it("cada rol solo entra a su zona", () => {
    expect(decidirAcceso("/admin/jurados", "admin")).toEqual({ tipo: "pasar" })
    expect(decidirAcceso("/admin", "juror")).toEqual({ tipo: "redirigir", a: "/jurado" })
    expect(decidirAcceso("/jurado", "admin")).toEqual({ tipo: "redirigir", a: "/admin" })
  })

  it("con sesión, el login y la raíz llevan al inicio del rol", () => {
    expect(decidirAcceso("/login", "juror")).toEqual({ tipo: "redirigir", a: "/jurado" })
    expect(decidirAcceso("/", "admin")).toEqual({ tipo: "redirigir", a: "/admin" })
  })

  it("no confunde prefijos parecidos", () => {
    expect(decidirAcceso("/administracion", null)).toEqual({ tipo: "pasar" })
  })
})
