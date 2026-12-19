import type { Metadata } from "next"
import { Suspense } from "react"
import { PanelJuradosEvento } from "@/modules/jurados-y-acceso"
import { Cargando } from "@/shared/components/estado-carga"

export const metadata: Metadata = { title: "Jurados del evento" }

export default function Pagina({ params }: PageProps<"/admin/eventos/[id]/jurados">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id }) => (
        <PanelJuradosEvento eventoId={id} />
      ))}
    </Suspense>
  )
}
