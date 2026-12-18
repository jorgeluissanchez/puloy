import { createClient } from "@supabase/supabase-js"
import { describe, expect, it } from "vitest"
import { CLAVE_SERVICIO_DEMO, CONTRASENA_ADMIN_DEMO, CONTRASENA_JURADO_DEMO, datos } from "@/platform/backend-simulado"
import type { Database } from "@/platform/supabase"
import { crearJuradoCon, nuevaContrasenaCon } from "./cuentas"

const URL = "http://supabase.test"
const cliente = (clave: string) => createClient<Database>(URL, clave, { auth: { persistSession: false } })

async function clientesComo(usuario: string) {
  const sesion = cliente("anon")
  const password = usuario === "admin" ? CONTRASENA_ADMIN_DEMO : CONTRASENA_JURADO_DEMO
  await sesion.auth.signInWithPassword({ email: `${usuario}@jurados.local`, password })
  return { sesion, servicio: cliente(CLAVE_SERVICIO_DEMO) }
}

describe("crear jurado", () => {
  it("el admin crea la cuenta con usuario derivado y puede iniciar sesión con la contraseña generada", async () => {
    const r = await crearJuradoCon(await clientesComo("admin"), { nombres: "Gabriela", apellidos: "Núñez Ríos" })
    expect(r).toMatchObject({ ok: true, credenciales: { usuario: "gnunez" } })
    if (!r.ok) return
    expect(datos().profiles.find((p) => p.username === "gnunez")).toMatchObject({
      role: "juror",
      full_name: "Gabriela Núñez Ríos",
    })
    const { error } = await cliente("anon").auth.signInWithPassword({
      email: "gnunez@jurados.local",
      password: r.credenciales.contrasena,
    })
    expect(error).toBeNull()
  })

  it("numera el usuario si ya existe", async () => {
    const r = await crearJuradoCon(await clientesComo("admin"), { nombres: "Alberto", apellidos: "Torres" })
    expect(r).toMatchObject({ ok: true, credenciales: { usuario: "atorres2" } })
  })

  it("un jurado no puede crear cuentas", async () => {
    const r = await crearJuradoCon(await clientesComo("atorres"), { nombres: "X", apellidos: "Y" })
    expect(r).toEqual({ ok: false, error: "Solo un administrador puede gestionar cuentas de jurado." })
  })
})

describe("nueva contraseña", () => {
  it("la contraseña anterior deja de servir y la nueva sí", async () => {
    const r = await nuevaContrasenaCon(await clientesComo("admin"), "00000000-0000-4000-8000-000000000001")
    expect(r).toMatchObject({ ok: true, credenciales: { usuario: "atorres" } })
    if (!r.ok) return
    const vieja = await cliente("anon").auth.signInWithPassword({
      email: "atorres@jurados.local",
      password: CONTRASENA_JURADO_DEMO,
    })
    expect(vieja.error).not.toBeNull()
    const nueva = await cliente("anon").auth.signInWithPassword({
      email: "atorres@jurados.local",
      password: r.credenciales.contrasena,
    })
    expect(nueva.error).toBeNull()
  })

  it("no cambia la contraseña del admin", async () => {
    const admin = datos().profiles.find((p) => p.role === "admin")
    const r = await nuevaContrasenaCon(await clientesComo("admin"), admin?.id ?? "")
    expect(r).toEqual({ ok: false, error: "La cuenta elegida no es de jurado." })
  })
})
