// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest"
import { supabaseNavegador } from "@/platform/supabase"
import { cerrarSesion, iniciarSesion } from "./iniciar-sesion"

afterEach(() => cerrarSesion(supabaseNavegador()))

describe("iniciarSesion", () => {
  it("lleva al admin a /admin y al jurado a /jurado", async () => {
    expect(await iniciarSesion(supabaseNavegador(), { usuario: "admin", contrasena: "Admin2027!" })).toBe("/admin")
    await cerrarSesion(supabaseNavegador())
    expect(await iniciarSesion(supabaseNavegador(), { usuario: "ATORRES", contrasena: "Jurado2027!" })).toBe("/jurado")
  })

  it("con datos incorrectos da un error genérico", async () => {
    await expect(iniciarSesion(supabaseNavegador(), { usuario: "admin", contrasena: "mala" })).rejects.toThrow(
      "Usuario o contraseña incorrectos.",
    )
  })
})
