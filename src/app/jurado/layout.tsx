import { Marco } from "../_composicion/marco"

export default function LayoutJurado({ children }: LayoutProps<"/jurado">) {
  return (
    <Marco inicio="/jurado" enlaces={[{ href: "/jurado", texto: "Mis eventos", icono: "mis-eventos" }]}>
      {children}
    </Marco>
  )
}
