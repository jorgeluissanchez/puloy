import { rutasAdmin } from "@/modules/eventos-y-agrupaciones"
import { Marco } from "../_composicion/marco"

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <Marco
      inicio={rutasAdmin.eventos}
      enlaces={[
        { href: rutasAdmin.eventos, texto: "Eventos", icono: "eventos" },
        { href: rutasAdmin.jurados, texto: "Jurados", icono: "jurados" },
      ]}
    >
      {children}
    </Marco>
  )
}
