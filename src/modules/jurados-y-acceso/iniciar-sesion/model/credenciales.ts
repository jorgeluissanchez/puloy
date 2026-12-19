import { z } from "zod"
import { DOMINIO_CORREO_INTERNO } from "@/platform/sesion"

export const credencialesSchema = z.object({
  usuario: z.string().trim().min(1, "Escribe tu usuario"),
  contrasena: z.string().min(1, "Escribe tu contraseña"),
})

export type Credenciales = z.infer<typeof credencialesSchema>

/** Sin correos reales: cada cuenta usa `<usuario>@jurados.local`. */
export const correoInterno = (usuario: string) => `${usuario.trim().toLowerCase()}@${DOMINIO_CORREO_INTERNO}`

/** Mensaje único para no revelar si el usuario existe. */
export const ERROR_CREDENCIALES =
  "Usuario o contraseña incorrectos. Revísalos en la hoja que te entregó la administración y vuelve a intentarlo."
export const ERROR_SIN_CONEXION = "No hay conexión. Revisa la señal o el wifi y vuelve a tocar «Entrar»."
