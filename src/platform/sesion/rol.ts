import type { Route } from "next"
import type { RolPerfil } from "../supabase/database.types"

export const DOMINIO_CORREO_INTERNO = "jurados.local"

export const inicioPorRol: Record<RolPerfil, Route> = { admin: "/admin" as Route, juror: "/jurado" as Route }

/** Prefijo de URL → rol que puede entrar. Lo aplica `src/proxy.ts`. */
const zonas: Array<{ prefijo: string; rol: RolPerfil }> = [
  { prefijo: "/admin", rol: "admin" },
  { prefijo: "/jurado", rol: "juror" },
]

export type DecisionAcceso = { tipo: "pasar" } | { tipo: "redirigir"; a: string }

export function decidirAcceso(ruta: string, rol: RolPerfil | null): DecisionAcceso {
  const zona = zonas.find((z) => ruta === z.prefijo || ruta.startsWith(`${z.prefijo}/`))
  if (ruta === "/" || ruta === "/login")
    return rol
      ? { tipo: "redirigir", a: inicioPorRol[rol] }
      : ruta === "/"
        ? { tipo: "redirigir", a: "/login" }
        : { tipo: "pasar" }
  if (!zona) return { tipo: "pasar" }
  if (!rol) return { tipo: "redirigir", a: "/login" }
  return zona.rol === rol ? { tipo: "pasar" } : { tipo: "redirigir", a: inicioPorRol[rol] }
}
