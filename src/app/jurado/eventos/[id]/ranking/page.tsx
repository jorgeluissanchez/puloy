import { Suspense } from "react"
import { RankingJuradoPage } from "@/modules/resultados"
import { Cargando } from "@/shared/components/estado-carga"

export default function Pagina({ params }: PageProps<"/jurado/eventos/[id]/ranking">) {
  return (
    <Suspense fallback={<Cargando />}>
      {params.then(({ id }) => (
        <RankingJuradoPage eventoId={id} />
      ))}
    </Suspense>
  )
}
