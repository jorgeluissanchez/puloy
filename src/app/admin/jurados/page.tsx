import type { Metadata } from "next"
import { JuradosPage } from "@/modules/jurados-y-acceso"

export const metadata: Metadata = { title: "Jurados" }

export default function Pagina() {
  return <JuradosPage />
}
