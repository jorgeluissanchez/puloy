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

/** Cabecera única de página: título + una línea a la izquierda, acción principal a la derecha. */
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
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="grid min-w-0 gap-1">
          <h1>{titulo}</h1>
          {descripcion ? <div className="text-muted-foreground max-w-prose">{descripcion}</div> : null}
        </div>
        {acciones ? <div className="flex shrink-0 flex-wrap gap-2">{acciones}</div> : null}
      </div>
    </header>
  )
}
