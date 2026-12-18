import type { Database } from "../supabase/database.types"

export type Tablas = Database["public"]["Tables"]
export type NombreTabla = keyof Tablas
export type Fila<T extends NombreTabla> = Tablas[T]["Row"]

export interface UsuarioAuth {
  id: string
  email: string
  password: string
}

export type Datos = { [T in NombreTabla]: Fila<T>[] } & { usuarios: UsuarioAuth[] }

/** Quién hace la petición: un perfil, la clave de servicio o nadie. */
export type Actor = { tipo: "perfil"; perfil: Fila<"profiles"> } | { tipo: "servicio" } | { tipo: "anonimo" }
