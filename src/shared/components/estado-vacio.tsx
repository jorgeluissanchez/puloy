import type { ReactNode } from "react"
import { Maracas } from "./ilustraciones"

interface Props {
  titulo: string
  texto?: ReactNode
  accion?: ReactNode
}

export function EstadoVacio({ titulo, texto, accion }: Props) {
  return (
    <section className="bg-card grid justify-items-center gap-3 rounded-xl border px-6 py-10 text-center">
      <Maracas />
      <h2 className="text-lg">{titulo}</h2>
      {texto ? <p className="text-muted-foreground max-w-prose">{texto}</p> : null}
      {accion}
    </section>
  )
}
