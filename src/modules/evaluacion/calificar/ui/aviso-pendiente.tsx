"use client"

import { useEffect } from "react"

/** Avisa al padre y, al recargar o cerrar la pestaña, pide confirmación al navegador. */
export function AvisoPendiente({
  pendiente,
  onPendiente,
}: {
  pendiente: boolean
  onPendiente?: (pendiente: boolean) => void
}) {
  useEffect(() => {
    onPendiente?.(pendiente)
    if (!pendiente) return
    const alSalir = (evento: BeforeUnloadEvent) => evento.preventDefault()
    window.addEventListener("beforeunload", alSalir)
    return () => window.removeEventListener("beforeunload", alSalir)
  }, [pendiente, onPendiente])
  return null
}
