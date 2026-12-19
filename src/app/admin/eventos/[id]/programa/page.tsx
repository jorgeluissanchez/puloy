import type { Metadata } from "next"
import { Suspense } from "react"
import { PanelAgrupaciones, PanelCategorias } from "@/modules/eventos-y-agrupaciones"
import { Cargando } from "@/shared/components/estado-carga"

export const metadata: Metadata = { title: "Programa" }

export default function Pagina({ params }: PageProps<"/admin/eventos/[id]/programa">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id }) => (
        <div className="grid gap-10">
          <PanelAgrupaciones eventoId={id} />
          <PanelCategorias eventoId={id} />
        </div>
      ))}
    </Suspense>
  )
}
