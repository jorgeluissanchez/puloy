import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/platform/supabase"
import { DOMINIO_CORREO_INTERNO } from "@/platform/sesion"
import { generarContrasena, generarUsuario, type Credenciales, type JuradoValido } from "../model/jurado"

type Cliente = SupabaseClient<Database>

/** `sesion`: cliente con la cookie de quien pide (para saber si es admin). `servicio`: clave de servicio. */
export interface Clientes {
  sesion: Cliente
  servicio: Cliente
}

export type Resultado = { ok: true; credenciales: Credenciales } | { ok: false; error: string }

const NO_PERMITIDO: Resultado = { ok: false, error: "Solo un administrador puede gestionar cuentas de jurado." }

async function esAdmin(sesion: Cliente) {
  const { data } = await sesion.auth.getUser()
  if (!data.user) return false
  const { data: perfil } = await sesion.from("profiles").select("role").eq("id", data.user.id).maybeSingle()
  return perfil?.role === "admin"
}

async function usuariosOcupados(servicio: Cliente) {
  const { data, error } = await servicio.from("profiles").select("username")
  if (error) throw error
  return data.map((p) => p.username)
}

/** Crea la cuenta del jurado con usuario derivado del nombre y contraseña aleatoria (se muestra una sola vez). */
export async function crearJuradoCon({ sesion, servicio }: Clientes, valores: JuradoValido): Promise<Resultado> {
  if (!(await esAdmin(sesion))) return NO_PERMITIDO
  const ocupados = await usuariosOcupados(servicio)
  for (let intento = 0; intento < 3; intento++) {
    const usuario = generarUsuario(valores.nombres, valores.apellidos, ocupados)
    const contrasena = generarContrasena()
    const { error } = await servicio.auth.admin.createUser({
      email: `${usuario}@${DOMINIO_CORREO_INTERNO}`,
      password: contrasena,
      email_confirm: true,
      user_metadata: { role: "juror", username: usuario, full_name: `${valores.nombres} ${valores.apellidos}` },
    })
    if (!error) return { ok: true, credenciales: { usuario, contrasena } }
    if (error.code !== "email_exists") return { ok: false, error: "No se pudo crear la cuenta. Inténtalo de nuevo." }
    ocupados.push(usuario)
  }
  return { ok: false, error: "No se pudo generar un usuario libre. Inténtalo de nuevo." }
}

/** Asigna una contraseña aleatoria nueva a un jurado (la anterior deja de servir). */
export async function nuevaContrasenaCon({ sesion, servicio }: Clientes, juradoId: string): Promise<Resultado> {
  if (!(await esAdmin(sesion))) return NO_PERMITIDO
  const { data: perfil } = await servicio.from("profiles").select("username,role").eq("id", juradoId).maybeSingle()
  if (perfil?.role !== "juror") return { ok: false, error: "La cuenta elegida no es de jurado." }
  const contrasena = generarContrasena()
  const { error } = await servicio.auth.admin.updateUserById(juradoId, { password: contrasena })
  if (error) return { ok: false, error: "No se pudo cambiar la contraseña. Inténtalo de nuevo." }
  return { ok: true, credenciales: { usuario: perfil.username, contrasena } }
}

export type ResultadoEliminar = { ok: true } | { ok: false; estado: 403 | 404 | 409; error: string }

/** Borra la cuenta de un jurado que nunca calificó: primero sus asignaciones, luego Auth (el perfil cae en cascada). */
export async function eliminarJuradoCon({ sesion, servicio }: Clientes, juradoId: string): Promise<ResultadoEliminar> {
  if (!(await esAdmin(sesion)))
    return { ok: false, estado: 403, error: "Solo un administrador puede gestionar cuentas de jurado." }
  const { data: perfil } = await servicio.from("profiles").select("role").eq("id", juradoId).maybeSingle()
  if (perfil?.role !== "juror") return { ok: false, estado: 404, error: "La cuenta elegida no es de jurado." }
  const calificaciones = await servicio.from("scores").select("id").eq("juror_id", juradoId).limit(1)
  if (calificaciones.error) throw calificaciones.error
  if (calificaciones.data.length > 0)
    return { ok: false, estado: 409, error: "Ya calificó, no se puede eliminar; quítalo del evento." }
  const asignaciones = await servicio.from("event_jurors").delete().eq("juror_id", juradoId)
  if (asignaciones.error) throw asignaciones.error
  const { error } = await servicio.auth.admin.deleteUser(juradoId)
  if (error) throw error
  return { ok: true }
}
