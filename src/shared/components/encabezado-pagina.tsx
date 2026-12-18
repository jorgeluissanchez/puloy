import type { Route } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { ChevronLeft } from "lucide-react"

interface Props {
  titulo: string
  volver?: { href: Route; texto: string }
  descripcion?: ReactNode
  acciones?: ReactNode
}

export function EncabezadoPagina({ titulo, volver, descripcion, acciones }: Props) {
  return (
    <header className="grid gap-2">
      {volver ? (
        <Link
          href={volver.href}
          className="text-muted-foreground inline-flex w-fit items-center gap-1 text-sm hover:underline"
        >
          <ChevronLeft className="size-4" aria-hidden />
          {volver.texto}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1>{titulo}</h1>
        {acciones}
      </div>
      {descripcion ? <div className="text-muted-foreground">{descripcion}</div> : null}
    </header>
  )
}
