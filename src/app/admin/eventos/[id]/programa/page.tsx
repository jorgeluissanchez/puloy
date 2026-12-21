import type { Metadata } from "next"
import { PantallaEvento } from "../../../../_composicion/secciones-evento"

export const metadata: Metadata = { title: "Programa" }

export default function Pagina() {
  return <PantallaEvento pantalla="programa" />
}
