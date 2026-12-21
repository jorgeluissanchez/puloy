import { http, HttpResponse } from "msw"
import { datos } from "./estado"
import { actorDe, crearToken, leerToken } from "./sesion"
import type { UsuarioAuth } from "./tipos"

const usuarioPublico = (u: UsuarioAuth) => ({
  id: u.id,
  aud: "authenticated",
  role: "authenticated",
  email: u.email,
  app_metadata: { provider: "email" },
  user_metadata: {},
  created_at: "2026-12-01T12:00:00.000Z",
})

function sesion(u: UsuarioAuth) {
  const expiresIn = 60 * 60 * 12
  return {
    access_token: crearToken(u.id, u.email),
    token_type: "bearer",
    expires_in: expiresIn,
    expires_at: Math.floor(Date.now() / 1000) + expiresIn,
    refresh_token: `rt-${u.id}`,
    user: usuarioPublico(u),
  }
}

const credencialesInvalidas = () =>
  HttpResponse.json(
    { code: "invalid_credentials", error_code: "invalid_credentials", msg: "Invalid login credentials" },
    { status: 400 },
  )

interface CuerpoCrear {
  email: string
  password: string
  user_metadata?: { role?: "admin" | "juror"; username?: string; full_name?: string }
}

/** Auth de Supabase (GoTrue) lo justo para iniciar sesión, refrescar y que el admin cree jurados. */
export const handlersAuth = [
  http.post("*/auth/v1/token", async ({ request }) => {
    const d = datos()
    const tipo = new URL(request.url).searchParams.get("grant_type")
    const cuerpo = (await request.json()) as { email?: string; password?: string; refresh_token?: string }
    const usuario =
      tipo === "refresh_token"
        ? d.usuarios.find((u) => `rt-${u.id}` === cuerpo.refresh_token)
        : d.usuarios.find((u) => u.email === cuerpo.email?.toLowerCase() && u.password === cuerpo.password)
    return usuario ? HttpResponse.json(sesion(usuario)) : credencialesInvalidas()
  }),

  http.get("*/auth/v1/user", ({ request }) => {
    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
    const usuario = datos().usuarios.find((u) => u.id === leerToken(token)?.sub)
    return usuario
      ? HttpResponse.json(usuarioPublico(usuario))
      : HttpResponse.json({ code: "bad_jwt", msg: "invalid JWT" }, { status: 401 })
  }),

  http.post("*/auth/v1/logout", () => new HttpResponse(null, { status: 204 })),

  http.post("*/auth/v1/admin/users", async ({ request }) => {
    const d = datos()
    if (actorDe(request, d).tipo !== "servicio") return HttpResponse.json({ msg: "not_admin" }, { status: 403 })
    const cuerpo = (await request.json()) as CuerpoCrear
    const email = cuerpo.email.toLowerCase()
    if (d.usuarios.some((u) => u.email === email)) {
      return HttpResponse.json(
        { code: "email_exists", msg: "A user with this email address has already been registered" },
        { status: 422 },
      )
    }
    const usuario: UsuarioAuth = { id: crypto.randomUUID(), email, password: cuerpo.password }
    d.usuarios.push(usuario)
    // Igual que el trigger `on_auth_user_created`: crea el perfil desde user_metadata.
    d.profiles.push({
      id: usuario.id,
      role: cuerpo.user_metadata?.role ?? "juror",
      username: cuerpo.user_metadata?.username ?? email.split("@")[0] ?? email,
      full_name: cuerpo.user_metadata?.full_name ?? "",
      created_at: new Date().toISOString(),
    })
    return HttpResponse.json(usuarioPublico(usuario))
  }),

  http.put("*/auth/v1/admin/users/:id", async ({ request, params }) => {
    const d = datos()
    if (actorDe(request, d).tipo !== "servicio") return HttpResponse.json({ msg: "not_admin" }, { status: 403 })
    const usuario = d.usuarios.find((u) => u.id === params.id)
    if (!usuario) return HttpResponse.json({ code: "user_not_found", msg: "User not found" }, { status: 404 })
    const cuerpo = (await request.json()) as { password?: string }
    if (cuerpo.password) usuario.password = cuerpo.password
    return HttpResponse.json(usuarioPublico(usuario))
  }),

  http.get("*/auth/v1/admin/users/:id", ({ request, params }) => {
    const d = datos()
    if (actorDe(request, d).tipo !== "servicio") return HttpResponse.json({ msg: "not_admin" }, { status: 403 })
    const usuario = d.usuarios.find((u) => u.id === params.id)
    if (!usuario) return HttpResponse.json({ code: "user_not_found", msg: "User not found" }, { status: 404 })
    return HttpResponse.json(usuarioPublico(usuario))
  }),

  // Como `profiles.id references auth.users on delete cascade`: se va la cuenta y su perfil.
  http.delete("*/auth/v1/admin/users/:id", ({ request, params }) => {
    const d = datos()
    if (actorDe(request, d).tipo !== "servicio") return HttpResponse.json({ msg: "not_admin" }, { status: 403 })
    const i = d.usuarios.findIndex((u) => u.id === params.id)
    if (i < 0) return HttpResponse.json({ code: "user_not_found", msg: "User not found" }, { status: 404 })
    const [usuario] = d.usuarios.splice(i, 1)
    d.profiles = d.profiles.filter((perfil) => perfil.id !== params.id)
    return HttpResponse.json(usuario ? usuarioPublico(usuario) : {})
  }),
]
