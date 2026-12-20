import { redirect } from "next/navigation"
import { Suspense } from "react"
import { rutasEvaluacion } from "@/modules/evaluacion"

/** Ruta vieja: las agrupaciones del evento viven ahora en el inicio del jurado. */
export default function Pagina({ params }: PageProps<"/jurado/eventos/[id]">) {
  return <Suspense fallback={null}>{params.then(({ id }) => redirect(rutasEvaluacion.evento(id)))}</Suspense>
}
