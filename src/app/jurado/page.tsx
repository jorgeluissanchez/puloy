import type { Metadata } from "next"
import { Suspense } from "react"
import { MisEventosPage } from "@/modules/evaluacion"
import { Cargando } from "@/shared/components/estado-carga"

export const metadata: Metadata = { title: "Mis eventos" }

export default function Pagina() {
  return (
    <Suspense fallback={<Cargando />}>
      <MisEventosPage />
    </Suspense>
  )
}
