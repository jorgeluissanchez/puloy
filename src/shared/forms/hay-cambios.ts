import { useStore, type AnyFormApi } from "@tanstack/react-form"

/** Forma comparable de un valor de formulario: texto sin espacios, vacío = null, fechas en ISO, números como número. */
export function normalizar(valor: unknown): unknown {
  if (valor === undefined || valor === null) return null
  if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? null : valor.toISOString()
  if (typeof valor === "string") {
    const limpio = valor.trim()
    return limpio === "" ? null : limpio
  }
  if (typeof valor === "number") return Number.isNaN(valor) ? null : valor
  if (Array.isArray(valor)) return valor.map(normalizar)
  if (typeof valor === "object")
    return Object.fromEntries(
      Object.entries(valor as Record<string, unknown>)
        .map(([clave, v]) => [clave, normalizar(v)] as const)
        .filter(([, v]) => v !== null)
        .toSorted(([a], [b]) => a.localeCompare(b)),
    )
  return valor
}

export function hayCambios(actuales: unknown, iniciales: unknown) {
  return JSON.stringify(normalizar(actuales)) !== JSON.stringify(normalizar(iniciales))
}

/** «Hay cambios» de verdad: cambiar y deshacer vuelve a false (el isDirty de TanStack se queda en true). */
export function useHayCambios(formulario: AnyFormApi, valoresIniciales: unknown = formulario.options.defaultValues) {
  const valores = useStore(formulario.store, (estado) => estado.values)
  return hayCambios(valores, valoresIniciales)
}
