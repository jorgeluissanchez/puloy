/** Parte de `platform/supabase` que puede importar el navegador: errores y tipos. Los clientes viven en `servidor.ts`. */
export {
  mensajeDeError,
  mensajesPorCodigo,
  tipoDeError,
  MENSAJE_SESION_VENCIDA,
  MENSAJE_SIN_CONEXION,
  type CodigoError,
  type TipoDeError,
} from "./errores"
export type { ClienteSupabase, Database, RolPerfil } from "./database.types"
