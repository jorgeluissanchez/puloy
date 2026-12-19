import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { Maracas } from "./ilustraciones"

/** Mientras llegan los datos: unas maracas que marcan el compás, sin bloques grises. */
export function Cargando({ texto = "Cargando…" }: { texto?: string }) {
  return (
    <div aria-busy="true" className="text-muted-foreground grid justify-items-center gap-2 py-10 text-sm">
      <Maracas className="h-12" />
      <output>{texto}</output>
    </div>
  )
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
