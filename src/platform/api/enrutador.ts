import "server-only"
import { ZodError, type z } from "zod"
import type { ClienteSupabase, RolPerfil } from "../supabase/database.types"
import { supabaseServicio } from "../supabase/servicio"
import { supabaseDePeticion } from "../supabase/servidor"
import { aErrorApi, ErrorApi, noAutenticado, noPermitido } from "./errores"

export type ClienteDeRuta = ClienteSupabase

export interface Usuario {
  id: string
  rol: RolPerfil
}

/** Lo que recibe cada endpoint: la petición ya leída y los clientes de Supabase. */
export interface Contexto {
  request: Request
  url: URL
  /** Parámetro de la ruta (`:id`). */
  param: (nombre: string) => string
  /** Cliente con la sesión del usuario: RLS decide qué ve y qué escribe. */
  supabase: ClienteSupabase
  /** Cliente con la clave secreta. Solo donde RLS no alcanza (cuentas de Auth). */
  servicio: () => ClienteSupabase
  /** Usuario de la sesión o null (verificado contra Supabase Auth, no solo la cookie). */
  usuario: () => Promise<Usuario | null>
  /** Usuario de la sesión o 401; con `rol`, 403 si no lo tiene. */
  requerir: (rol?: RolPerfil) => Promise<Usuario>
  /** Cuerpo JSON validado con zod (400 si no cumple). */
  cuerpo: <T extends z.ZodType>(esquema: T) => Promise<z.output<T>>
}

type Metodo = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

export interface RutaApi {
  metodo: Metodo
  /** Ruta bajo /api con parámetros `:nombre`, p. ej. `/eventos/:id/categorias`. */
  patron: string
  manejar: (ctx: Contexto) => Promise<unknown>
}

export const ruta = (metodo: Metodo, patron: string, manejar: RutaApi["manejar"]): RutaApi => ({
  metodo,
  patron,
  manejar,
})

function coincidir(patron: string, camino: string): Record<string, string> | null {
  const partesPatron = patron.split("/").filter(Boolean)
  const partes = camino.split("/").filter(Boolean)
  if (partesPatron.length !== partes.length) return null
  const params: Record<string, string> = {}
  for (const [i, parte] of partesPatron.entries()) {
    const valor = partes[i] ?? ""
    if (parte.startsWith(":")) params[parte.slice(1)] = decodeURIComponent(valor)
    else if (parte !== valor) return null
  }
  return params
}

function crearContexto(request: Request, params: Record<string, string>, supabase: ClienteSupabase): Contexto {
  let usuario: Promise<Usuario | null> | undefined
  const leerUsuario = async (): Promise<Usuario | null> => {
    const { data } = await supabase.auth.getUser()
    if (!data.user) return null
    const { data: perfil } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle()
    return perfil ? { id: data.user.id, rol: perfil.role } : null
  }
  const ctx: Contexto = {
    request,
    url: new URL(request.url),
    param: (nombre) => {
      const valor = params[nombre]
      if (valor === undefined) throw new ErrorApi(400, "parametro_faltante", nombre)
      return valor
    },
    supabase,
    servicio: supabaseServicio,
    usuario: () => (usuario ??= leerUsuario()),
    requerir: async (rol) => {
      const actual = await ctx.usuario()
      if (!actual) throw noAutenticado()
      if (rol && actual.rol !== rol) throw noPermitido()
      return actual
    },
    cuerpo: async (esquema) => {
      const json: unknown = await request.json().catch(() => {
        throw new ErrorApi(400, "cuerpo_invalido", "cuerpo_invalido")
      })
      return esquema.parse(json)
    },
  }
  return ctx
}

function respuestaDeError(error: unknown): Response {
  if (error instanceof ZodError)
    return Response.json(
      { error: { code: "datos_invalidos", message: "datos_invalidos", detalles: error.issues } },
      { status: 400 },
    )
  const e = aErrorApi(error)
  if (e.status >= 500) console.error("[api]", error)
  return Response.json({ error: { code: e.code, message: e.message } }, { status: e.status })
}

function aRespuesta(resultado: unknown): Response {
  if (resultado instanceof Response) return resultado
  if (resultado === undefined) return new Response(null, { status: 204 })
  return Response.json(resultado)
}

/** Busca el endpoint por método y ruta, lo ejecuta con la sesión de la petición y fija las cookies renovadas. */
export function crearEnrutador(rutas: RutaApi[], prefijo = "/api") {
  return async function enrutar(request: Request): Promise<Response> {
    const camino = new URL(request.url).pathname.slice(prefijo.length) || "/"
    const candidatas = rutas.filter((r) => coincidir(r.patron, camino))
    const elegida = candidatas.find((r) => r.metodo === request.method)
    if (!elegida) {
      const status = candidatas.length > 0 ? 405 : 404
      return Response.json({ error: { code: "ruta_desconocida", message: "ruta_desconocida" } }, { status })
    }
    const params = coincidir(elegida.patron, camino) ?? {}
    const { supabase, fijarCookies } = supabaseDePeticion(request)
    let respuesta: Response
    try {
      respuesta = aRespuesta(await elegida.manejar(crearContexto(request, params, supabase)))
    } catch (error) {
      respuesta = respuestaDeError(error)
    }
    respuesta.headers.set("Cache-Control", "no-store")
    return fijarCookies(respuesta)
  }
}
