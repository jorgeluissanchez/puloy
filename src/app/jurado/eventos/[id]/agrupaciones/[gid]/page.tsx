import type { Metadata } from "next"
import { Suspense } from "react"
import { CalificarPage } from "@/modules/evaluacion"
import { Cargando } from "@/shared/components/estado-carga"

export const metadata: Metadata = { title: "Calificar" }

export default function Pagina({ params }: PageProps<"/jurado/eventos/[id]/agrupaciones/[gid]">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id, gid }) => (
        <CalificarPage eventoId={id} grupoId={gid} />
      ))}
    </Suspense>
  )
}
