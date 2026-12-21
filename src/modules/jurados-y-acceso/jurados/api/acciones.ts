import { api, ErrorDeApi, seg } from "@/platform/api"
import { mensajeDeError } from "@/platform/supabase"
import type { ValoresJurado } from "../model/jurado"
import type { Resultado } from "./cuentas"

async function pedirCuenta(pedir: () => Promise<Resultado>): Promise<Resultado> {
  try {
    return await pedir()
  } catch (error) {
    if (error instanceof ErrorDeApi && error.code === "datos_invalidos")
      return { ok: false, error: "Revisa los nombres y apellidos." }
    return { ok: false, error: mensajeDeError(error) }
  }
}

/** Crea la cuenta del jurado en el servidor (`POST /api/jurados`); la contraseña se muestra una sola vez. */
export const crearJurado = (valores: ValoresJurado) => pedirCuenta(() => api.post<Resultado>("/api/jurados", valores))

export const nuevaContrasena = (juradoId: string) =>
  pedirCuenta(() => api.post<Resultado>(`/api/jurados/${seg(juradoId)}/contrasena`))

/** Borra la cuenta de un jurado sin calificaciones (`DELETE /api/jurados/:id`); si ya calificó, el servidor lo explica. */
export async function eliminarJurado(juradoId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await api.delete(`/api/jurados/${seg(juradoId)}`)
    return { ok: true }
  } catch (error) {
    if (error instanceof ErrorDeApi && error.code === "jurado_no_eliminable") return { ok: false, error: error.message }
    return { ok: false, error: mensajeDeError(error) }
  }
}
