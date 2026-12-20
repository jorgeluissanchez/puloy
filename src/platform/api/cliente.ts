/** Error de `/api`: conserva `message` (código de la base) y `status` para `mensajeDeError` y `tipoDeError`. */
export class ErrorDeApi extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

const base = () => (typeof window === "undefined" ? "http://localhost" : window.location.origin)

async function pedir<T>(metodo: string, ruta: string, cuerpo?: unknown): Promise<T> {
  const conCuerpo = cuerpo !== undefined && !(cuerpo instanceof FormData)
  const respuesta = await fetch(new URL(ruta, base()), {
    method: metodo,
    credentials: "same-origin",
    headers: conCuerpo ? { "Content-Type": "application/json" } : undefined,
    body: cuerpo instanceof FormData ? cuerpo : conCuerpo ? JSON.stringify(cuerpo) : undefined,
  })
  if (respuesta.status === 204) return undefined as T
  const json: unknown = await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    const error =
      json && typeof json === "object" && "error" in json ? (json.error as { code?: string; message?: string }) : {}
    throw new ErrorDeApi(respuesta.status, error.code ?? "error", error.message ?? respuesta.statusText)
  }
  return json as T
}

/** Cliente HTTP del navegador: todo pasa por los endpoints `/api` del propio Next (BFF), nunca directo a Supabase. */
export const api = {
  get: <T>(ruta: string) => pedir<T>("GET", ruta),
  post: <T>(ruta: string, cuerpo?: unknown) => pedir<T>("POST", ruta, cuerpo ?? {}),
  put: <T>(ruta: string, cuerpo?: unknown) => pedir<T>("PUT", ruta, cuerpo ?? {}),
  patch: <T>(ruta: string, cuerpo?: unknown) => pedir<T>("PATCH", ruta, cuerpo ?? {}),
  delete: <T = void>(ruta: string) => pedir<T>("DELETE", ruta),
}

/** Codifica un segmento de ruta. */
export const seg = (valor: string) => encodeURIComponent(valor)
