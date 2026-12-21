import { Suspense } from "react"
import { Cargando } from "@/shared/components/estado-carga"
import { EventoConSecciones } from "../../../_composicion/secciones-evento"

export default function Layout({ params, children }: LayoutProps<"/admin/eventos/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id }) => (
        <EventoConSecciones eventoId={id}>{children}</EventoConSecciones>
      ))}
    </Suspense>
  )
}
