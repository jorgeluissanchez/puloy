import { Suspense } from "react"
import { EventoLayout } from "@/modules/eventos-y-agrupaciones"
import { Cargando } from "@/shared/components/estado-carga"
import { seccionesEvento } from "../../../_composicion/secciones-evento"

export default function Layout({ params, children }: LayoutProps<"/admin/eventos/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id }) => (
        <EventoLayout eventoId={id} secciones={seccionesEvento(id)}>
          {children}
        </EventoLayout>
      ))}
    </Suspense>
  )
}
