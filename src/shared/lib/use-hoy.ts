import { useSyncExternalStore } from "react"

const sinCambios = () => () => {}

/** Fecha de hoy (AAAA-MM-DD) solo en el navegador; en el prerender es null para no fijar una fecha vieja. */
export function useHoy(): string | null {
  return useSyncExternalStore(
    sinCambios,
    () => new Date().toISOString().slice(0, 10),
    () => null,
  )
}
