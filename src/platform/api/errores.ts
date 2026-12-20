import { mensajesPorCodigo } from "../supabase/errores"

/** Error con estado HTTP que el enrutador devuelve tal cual: `{ error: { code, message } }`. */
export class ErrorApi extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message = code) {
    super(message)
    this.status = status
    this.code = code
  }
}

export const noAutenticado = () => new ErrorApi(401, "no_autenticado", "session missing")
export const noPermitido = () => new ErrorApi(403, "not_allowed", "not_allowed")
export const noEncontrado = () => new ErrorApi(404, "no_encontrado", "no_encontrado")

const PROHIBIDOS = new Set(["not_allowed", "not_assigned", "ranking_not_published"])
const INVALIDOS = new Set(["invalid_values", "penalty_reason_required", "annulment_reason_required"])

interface ErrorPostgrest {
  code?: string
  message?: string
  status?: number
}

const esObjeto = (e: unknown): e is ErrorPostgrest => !!e && typeof e === "object"

/**
 * Traduce un error de Supabase (PostgREST, Auth, Storage) a estado HTTP sin perder el mensaje de la base:
 * el navegador lo sigue leyendo con `mensajeDeError` (`scoring_disabled`, nombre de la restricción…).
 */
export function aErrorApi(error: unknown): ErrorApi {
  if (error instanceof ErrorApi) return error
  if (!esObjeto(error)) return new ErrorApi(500, "error_interno", "error_interno")
  const mensaje = error.message ?? ""
  const codigo = error.code ?? ""
  if (codigo === "PGRST301" || codigo === "PGRST303" || /jwt expired|session missing/i.test(mensaje))
    return new ErrorApi(401, codigo || "no_autenticado", mensaje)
  if (codigo === "PGRST116") return new ErrorApi(404, codigo, mensaje)
  if (codigo === "42501") return new ErrorApi(403, codigo, "not_allowed")
  if (mensaje in mensajesPorCodigo) {
    const status = PROHIBIDOS.has(mensaje) ? 403 : INVALIDOS.has(mensaje) ? 422 : 409
    return new ErrorApi(status, mensaje, mensaje)
  }
  if (["23505", "23503", "23514", "23P01"].includes(codigo)) return new ErrorApi(409, codigo, mensaje)
  return new ErrorApi(500, "error_interno", "error_interno")
}
