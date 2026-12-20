import { CLAVE_PUBLICA_DEMO, CLAVE_SECRETA_DEMO } from "./claves-demo"

const demo = () => process.env.NEXT_PUBLIC_DEMO === "true"

/** En demo, siempre el simulador de `/demo-supabase` (aunque .env.local traiga el proyecto real). */
export function urlSupabase(): string {
  if (demo()) return `http://localhost:${process.env.PORT ?? 3000}/demo-supabase`
  return process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321"
}

/** Clave publicable (`sb_publishable_…`) o la anon heredada. Solo la usa el servidor. */
export function clavePublica(): string {
  if (demo()) return CLAVE_PUBLICA_DEMO
  const clave =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (clave) return clave
  throw new Error("Falta SUPABASE_PUBLISHABLE_KEY en el servidor")
}

/** Clave secreta (`sb_secret_…`) o la service_role heredada. Nunca con prefijo NEXT_PUBLIC_. */
export function claveSecreta(): string {
  if (demo()) return CLAVE_SECRETA_DEMO
  const clave = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (clave) return clave
  throw new Error("Falta SUPABASE_SECRET_KEY en el servidor")
}

/** Cookies de sesión solo para el servidor: el navegador no las lee (no hay cliente de Supabase en él). */
export const opcionesCookieSesion = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_DEMO !== "true",
  sameSite: "lax",
  path: "/",
} as const
