import { crearSemilla } from "./semilla"
import type { Datos } from "./tipos"

const CLAVE = Symbol.for("puloy.backend-simulado")
type ConEstado = typeof globalThis & { [CLAVE]?: Datos }

/** Estado en memoria del simulador. Vive en globalThis para sobrevivir a la recarga en caliente. */
export function datos(): Datos {
  const global = globalThis as ConEstado
  global[CLAVE] ??= crearSemilla()
  return global[CLAVE]
}

export function reiniciarDatos() {
  ;(globalThis as ConEstado)[CLAVE] = crearSemilla()
}
