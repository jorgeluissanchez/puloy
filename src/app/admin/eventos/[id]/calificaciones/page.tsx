import { Suspense } from "react"
import { PanelCalificaciones } from "@/modules/evaluacion"
import { Cargando } from "@/shared/components/estado-carga"

export default function Pagina({ params }: PageProps<"/admin/eventos/[id]/calificaciones">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id }) => (
        <PanelCalificaciones eventoId={id} />
      ))}
    </Suspense>
  )
}
