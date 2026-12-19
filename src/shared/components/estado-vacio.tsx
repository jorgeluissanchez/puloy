import type { ReactNode } from "react"
import { CapaAfiche } from "./capa-afiche"

interface Props {
  titulo: string
  texto?: ReactNode
  accion?: ReactNode
}

export function EstadoVacio({ titulo, texto, accion }: Props) {
  return (
    <section className="grid justify-items-center gap-3 rounded-2xl border border-dashed bg-white px-6 py-10 text-center">
      <CapaAfiche id="mariposa-05" className="mariposas-flotan w-16" />
      <h2 className="text-lg font-bold text-balance">{titulo}</h2>
      {texto ? <p className="text-muted-foreground max-w-prose">{texto}</p> : null}
      {accion}
    </section>
  )
}
