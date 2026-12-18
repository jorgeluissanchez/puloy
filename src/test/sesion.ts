import { CONTRASENA_ADMIN_DEMO, CONTRASENA_JURADO_DEMO, DOMINIO_INTERNO } from "@/platform/backend-simulado"
import { supabaseNavegador } from "@/platform/supabase"

/** Inicia sesión contra el backend simulado (MSW). `usuario` = admin | atorres | cmendoza | … */
export async function iniciarSesionComo(usuario: string) {
  const password = usuario === "admin" ? CONTRASENA_ADMIN_DEMO : CONTRASENA_JURADO_DEMO
  const { error } = await supabaseNavegador().auth.signInWithPassword({
    email: `${usuario}@${DOMINIO_INTERNO}`,
    password,
  })
  if (error) throw error
}

export async function cerrarSesion() {
  await supabaseNavegador().auth.signOut()
}
