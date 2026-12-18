import type { Actor, Datos } from "./tipos"

export const CLAVE_SERVICIO_DEMO = "clave-servicio-demo"

const base64url = (texto: string) =>
  btoa(unescape(encodeURIComponent(texto)))
    .replace(/=+$/, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")

function desdeBase64url(texto: string): string {
  const normal = texto.replace(/-/g, "+").replace(/_/g, "/")
  return decodeURIComponent(escape(atob(normal + "=".repeat((4 - (normal.length % 4)) % 4))))
}

/** JWT sin firma (solo demo): supabase-js lee `sub` y `exp`; nunca se usa con el backend real. */
export function crearToken(usuarioId: string, email: string): string {
  const ahora = Math.floor(Date.now() / 1000)
  const cabecera = base64url(JSON.stringify({ alg: "none", typ: "JWT" }))
  const cuerpo = base64url(
    JSON.stringify({
      sub: usuarioId,
      email,
      role: "authenticated",
      aud: "authenticated",
      iat: ahora,
      exp: ahora + 60 * 60 * 12,
    }),
  )
  return `${cabecera}.${cuerpo}.demo`
}

export function leerToken(token: string): { sub: string } | null {
  const partes = token.split(".")
  if (partes.length !== 3 || !partes[1]) return null
  try {
    const cuerpo: unknown = JSON.parse(desdeBase64url(partes[1]))
    return cuerpo && typeof cuerpo === "object" && "sub" in cuerpo && typeof cuerpo.sub === "string"
      ? { sub: cuerpo.sub }
      : null
  } catch {
    return null
  }
}

export function actorDe(request: Request, datos: Datos): Actor {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
  if (token === CLAVE_SERVICIO_DEMO) return { tipo: "servicio" }
  const leido = leerToken(token)
  const perfil = leido ? datos.profiles.find((p) => p.id === leido.sub) : undefined
  return perfil ? { tipo: "perfil", perfil } : { tipo: "anonimo" }
}
