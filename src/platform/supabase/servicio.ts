import "server-only"
import { createClient } from "@supabase/supabase-js"
import { claveSecreta, urlSupabase } from "./config"
import type { ClienteSupabase, Database } from "./database.types"

/** Clave secreta: solo para lo que RLS no permite a nadie (crear cuentas de jurado). Nunca en el cliente. */
export function supabaseServicio(): ClienteSupabase {
  return createClient<Database>(urlSupabase(), claveSecreta(), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
