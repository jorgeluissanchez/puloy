import { Suspense } from "react"
import { PanelRanking, PanelReportes } from "@/modules/resultados"
import { Cargando } from "@/shared/components/estado-carga"

export default function Pagina({ params }: PageProps<"/admin/eventos/[id]/resultados">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id }) => (
        <div className="grid gap-10">
          <PanelRanking eventoId={id} />
          <PanelReportes eventoId={id} />
        </div>
      ))}
    </Suspense>
  )
}
