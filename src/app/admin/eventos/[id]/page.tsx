import { Suspense } from "react"
import { EventoPage } from "@/modules/eventos-y-agrupaciones"
import { Cargando } from "@/shared/components/estado-carga"
import { pestanasEvento } from "../../../_composicion/pestanas-evento"

export default function Pagina({ params }: PageProps<"/admin/eventos/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id }) => (
        <EventoPage eventoId={id} pestanas={pestanasEvento(id)} />
      ))}
    </Suspense>
  )
}
