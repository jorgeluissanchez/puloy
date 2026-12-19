import type { Route } from "next"
import { inicioPorRol } from "@/platform/sesion"
import { tipoDeError, type ClienteSupabase } from "@/platform/supabase"
import { correoInterno, ERROR_CREDENCIALES, type Credenciales } from "../model/credenciales"

export class CredencialesInvalidas extends Error {
  constructor() {
    super(ERROR_CREDENCIALES)
  }
}

/** Inicia sesión y devuelve a dónde ir según el rol del perfil. */
export async function iniciarSesion(cliente: ClienteSupabase, credenciales: Credenciales): Promise<Route> {
  const { data, error } = await cliente.auth.signInWithPassword({
    email: correoInterno(credenciales.usuario),
    password: credenciales.contrasena,
  })
  if (error && tipoDeError(error) === "red") throw error
  if (error || !data.user) throw new CredencialesInvalidas()
  const perfil = await cliente.from("profiles").select("role").eq("id", data.user.id).single()
  if (perfil.error) {
    await cliente.auth.signOut()
    throw new CredencialesInvalidas()
  }
  return inicioPorRol[perfil.data.role]
}

export async function cerrarSesion(cliente: ClienteSupabase) {
  await cliente.auth.signOut()
}
