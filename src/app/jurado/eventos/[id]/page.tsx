import { Suspense } from "react"
import { EventoJuradoPage } from "@/modules/evaluacion"
import { Cargando } from "@/shared/components/estado-carga"

export default function Pagina({ params }: PageProps<"/jurado/eventos/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id }) => (
        <EventoJuradoPage eventoId={id} />
      ))}
    </Suspense>
  )
}
