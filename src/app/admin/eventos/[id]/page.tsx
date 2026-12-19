import type { Metadata } from "next"
import { Suspense } from "react"
import { PanelResumen } from "@/modules/evaluacion"
import { EstadoEvento } from "@/modules/eventos-y-agrupaciones"
import { Cargando } from "@/shared/components/estado-carga"

export const metadata: Metadata = { title: "Resumen del evento" }

export default function Pagina({ params }: PageProps<"/admin/eventos/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id }) => (
        <div className="grid gap-8">
          <PanelResumen eventoId={id} />
          <EstadoEvento eventoId={id} />
        </div>
      ))}
    </Suspense>
  )
}
