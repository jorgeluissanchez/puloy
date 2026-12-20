import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { decidirAcceso } from "@/platform/sesion"
import type { Database, RolPerfil } from "@/platform/supabase"
import { clavePublica, opcionesCookieSesion, urlSupabase } from "@/platform/supabase/config"

/** Refresca la sesión de Supabase (cookies httpOnly) y aplica el acceso por rol antes de renderizar. `/api` refresca en su enrutador. */
export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request })
  const supabase = createServerClient<Database>(urlSupabase(), clavePublica(), {
    cookieOptions: opcionesCookieSesion,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (porFijar) => {
        for (const { name, value } of porFijar) request.cookies.set(name, value)
        respuesta = NextResponse.next({ request })
        for (const { name, value, options } of porFijar) respuesta.cookies.set(name, value, options)
      },
    },
  })

  const { data } = await supabase.auth.getUser()
  let rol: RolPerfil | null = null
  if (data.user) {
    const perfil = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle()
    rol = perfil.data?.role ?? null
  }

  const decision = decidirAcceso(request.nextUrl.pathname, rol)
  if (decision.tipo === "redirigir") {
    const destino = request.nextUrl.clone()
    destino.pathname = decision.a
    destino.search = ""
    const redireccion = NextResponse.redirect(destino)
    for (const cookie of respuesta.cookies.getAll()) redireccion.cookies.set(cookie)
    return redireccion
  }
  return respuesta
}

export const config = {
  matcher: ["/", "/login", "/admin/:path*", "/jurado/:path*"],
}
