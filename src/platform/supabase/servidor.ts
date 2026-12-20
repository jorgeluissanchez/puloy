import "server-only"
import { createServerClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr"
import { clavePublica, opcionesCookieSesion, urlSupabase } from "./config"
import type { ClienteSupabase, Database } from "./database.types"

interface CookiePorFijar {
  name: string
  value: string
  options: Parameters<typeof serializeCookieHeader>[2]
}

export interface SupabaseDePeticion {
  supabase: ClienteSupabase
  /** Copia en la respuesta las cookies de sesión que Supabase haya renovado o borrado. */
  fijarCookies: (respuesta: Response) => Response
}

/** Cliente con la sesión (cookies httpOnly) de quien hace la petición: RLS aplica como ese usuario. */
export function supabaseDePeticion(request: Request): SupabaseDePeticion {
  const porFijar: CookiePorFijar[] = []
  const cabeceras = new Headers()
  const supabase = createServerClient<Database>(urlSupabase(), clavePublica(), {
    cookieOptions: opcionesCookieSesion,
    cookies: {
      getAll: () =>
        parseCookieHeader(request.headers.get("cookie") ?? "").map((c) => ({ name: c.name, value: c.value ?? "" })),
      setAll: (cookies, headers) => {
        porFijar.push(...cookies)
        for (const [nombre, valor] of Object.entries(headers ?? {})) cabeceras.set(nombre, valor)
      },
    },
  })
  return {
    supabase,
    fijarCookies: (respuesta) => {
      for (const { name, value, options } of porFijar)
        respuesta.headers.append("Set-Cookie", serializeCookieHeader(name, value, options))
      cabeceras.forEach((valor, nombre) => respuesta.headers.set(nombre, valor))
      return respuesta
    },
  }
}
