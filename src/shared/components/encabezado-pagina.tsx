import type { Route } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { ChevronLeft } from "lucide-react"

interface Props {
  titulo: ReactNode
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
          className="text-muted-foreground hover:text-foreground -ml-1 inline-flex min-h-11 w-fit items-center gap-1 rounded-md px-1 text-sm font-medium"
        >
          <ChevronLeft className="size-4" aria-hidden />
          {volver.texto}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>{titulo}</h1>
        {acciones}
      </div>
      {descripcion ? <div className="text-muted-foreground">{descripcion}</div> : null}
    </header>
  )
}
