import { createClient } from "@supabase/supabase-js"
import { api } from "@/platform/api"
import { CONTRASENA_ADMIN_DEMO, CONTRASENA_JURADO_DEMO, DOMINIO_INTERNO } from "@/platform/backend-simulado"
import type { ClienteSupabase, Database } from "@/platform/supabase"
import { vaciarCookies } from "./api"

const contrasenaDe = (usuario: string) => (usuario === "admin" ? CONTRASENA_ADMIN_DEMO : CONTRASENA_JURADO_DEMO)

/** Inicia sesión por `/api/auth/login` (cookie de sesión). `usuario` = admin | atorres | cmendoza | … */
export async function iniciarSesionComo(usuario: string) {
  await api.post("/api/auth/login", { usuario, contrasena: contrasenaDe(usuario) })
}

export async function cerrarSesion() {
  await api.post("/api/auth/logout").catch(() => undefined)
  vaciarCookies()
}

/** Cliente de Supabase con sesión, como el que reciben los endpoints (para probar funciones de servidor). */
export async function clienteSupabaseComo(usuario: string): Promise<ClienteSupabase> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://supabase.test"
  const cliente = createClient<Database>(url, "anon", { auth: { persistSession: false } })
  const { error } = await cliente.auth.signInWithPassword({
    email: `${usuario}@${DOMINIO_INTERNO}`,
    password: contrasenaDe(usuario),
  })
  if (error) throw error
  return cliente
}
