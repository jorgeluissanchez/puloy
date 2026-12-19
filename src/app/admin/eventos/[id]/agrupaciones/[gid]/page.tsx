import type { Metadata } from "next"
import { Suspense } from "react"
import { PanelCalificaciones } from "@/modules/evaluacion"
import { AgrupacionPage } from "@/modules/eventos-y-agrupaciones"
import { Cargando } from "@/shared/components/estado-carga"

export const metadata: Metadata = { title: "Agrupación" }

export default function Pagina({ params }: PageProps<"/admin/eventos/[id]/agrupaciones/[gid]">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id, gid }) => (
        <AgrupacionPage
          eventoId={id}
          grupoId={gid}
          calificaciones={<PanelCalificaciones eventoId={id} grupoId={gid} />}
        />
      ))}
    </Suspense>
  )
}
