import "server-only"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { env } from "@/shared/config/env"
import type { Database } from "./database.types"

/** Cliente con la sesión de quien hace la petición (Server Components y Server Actions). */
export async function supabaseServidor() {
  const almacen = await cookies()
  return createServerClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (porFijar) => {
        try {
          for (const { name, value, options } of porFijar) almacen.set(name, value, options)
        } catch {
          // Desde un Server Component no se pueden escribir cookies; el proxy refresca la sesión.
        }
      },
    },
  })
}
