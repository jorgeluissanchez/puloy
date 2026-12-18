import "server-only"
import { createClient } from "@supabase/supabase-js"
import { env } from "@/shared/config/env"
import type { Database } from "./database.types"

/** Clave de servicio: SOLO en Server Actions de administración. Nunca importar desde el cliente. */
export function supabaseServicio() {
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY || (env.demo ? "clave-servicio-demo" : undefined)
  if (!clave) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY en el servidor")
  return createClient<Database>(env.supabaseUrl, clave, { auth: { persistSession: false } })
}
