import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { Skeleton } from "@/shared/ui/skeleton"

export function Cargando({ texto = "Cargando…" }: { texto?: string }) {
  return (
    <div aria-busy="true" className="grid gap-3">
      <output className="sr-only">{texto}</output>
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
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
