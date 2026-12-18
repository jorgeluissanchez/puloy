import type { Metadata } from "next"
import { EventosPage } from "@/modules/eventos-y-agrupaciones"

export const metadata: Metadata = { title: "Eventos" }

export default function Pagina() {
  return <EventosPage />
}
