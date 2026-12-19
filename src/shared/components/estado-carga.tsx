"use client"

import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { useCargaPendiente } from "./telon-carga"

/** Marca una parte de la página como pendiente: la carga se ve una sola vez, en el telón global. */
export function Cargando(_props: { texto?: string }) {
  useCargaPendiente()
  return null
}

export function ErrorDeCarga({
  mensaje = "No se pudo cargar la información. Revisa tu conexión e inténtalo de nuevo.",
}: {
  mensaje?: string
}) {
  return (
    <Alert variant="destructive">
      <AlertTitle>Algo salió mal</AlertTitle>
      <AlertDescription>{mensaje}</AlertDescription>
    </Alert>
  )
}
