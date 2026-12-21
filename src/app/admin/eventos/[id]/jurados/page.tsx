import type { Metadata } from "next"
import { PantallaEvento } from "../../../../_composicion/secciones-evento"

export const metadata: Metadata = { title: "Jurados del evento" }

export default function Pagina() {
  return <PantallaEvento pantalla="jurados" />
}
