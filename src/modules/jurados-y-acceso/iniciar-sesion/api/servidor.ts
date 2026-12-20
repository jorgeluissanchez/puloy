import { ruta, type RutaApi } from "@/platform/api/enrutador"
import { ErrorApi } from "@/platform/api/errores"
import { inicioPorRol } from "@/platform/sesion/rol"
import { correoInterno, credencialesSchema } from "../model/credenciales"

const credencialesInvalidas = () => new ErrorApi(401, "credenciales_invalidas", "credenciales_invalidas")

/** Sesión con Supabase Auth guardada en cookies httpOnly: el navegador nunca ve los tokens. */
export const rutasAuth: RutaApi[] = [
  ruta("POST", "/auth/login", async ({ supabase, cuerpo }) => {
    const { usuario, contrasena } = await cuerpo(credencialesSchema)
    const { data, error } = await supabase.auth.signInWithPassword({
      email: correoInterno(usuario),
      password: contrasena,
    })
    if (error?.name === "AuthRetryableFetchError") throw new ErrorApi(503, "sin_conexion", "fetch failed")
    if (error || !data.user) throw credencialesInvalidas()
    const perfil = await supabase.from("profiles").select("role").eq("id", data.user.id).single()
    if (perfil.error) {
      await supabase.auth.signOut()
      throw credencialesInvalidas()
    }
    return { rol: perfil.data.role, destino: inicioPorRol[perfil.data.role] }
  }),

  ruta("POST", "/auth/logout", async ({ supabase }) => {
    await supabase.auth.signOut()
  }),

  ruta("GET", "/auth/sesion", async ({ requerir }) => {
    const { id, rol } = await requerir()
    return { id, rol, inicio: inicioPorRol[rol] }
  }),
]
