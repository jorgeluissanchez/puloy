import type { Metadata } from "next"
import { MisEventosPage } from "@/modules/evaluacion"

export const metadata: Metadata = { title: "Mis eventos" }

export default function Pagina() {
  return <MisEventosPage />
}
