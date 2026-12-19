import type { Route } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { ChevronLeft } from "lucide-react"
import { CapaAfiche } from "./capa-afiche"
import { TrazoSubrayado } from "./trazos"

interface Props {
  titulo: ReactNode
  volver?: { href: Route; texto: string }
  descripcion?: ReactNode
  acciones?: ReactNode
  /** El momento ilustrado de la pantalla: un personaje del afiche junto al título (desde tablet). */
  personaje?: "torito" | "perro"
}

/** Cabecera única de página: título rotulado con su trazo rojo + una línea, acción principal a la derecha. */
export function EncabezadoPagina({ titulo, volver, descripcion, acciones, personaje }: Props) {
  return (
    <header className="relative isolate grid gap-2">
      {personaje ? (
        <CapaAfiche
          id={personaje}
          className="animate-aparecer absolute right-0 bottom-0 -z-10 hidden w-36 sm:block lg:w-44"
        />
      ) : null}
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
          <h1 className="text-balance">
            <span className="relative inline-block pb-2">
              {titulo}
              <TrazoSubrayado className="text-tradicion absolute inset-x-0 bottom-0 h-2.5 [&_path]:animate-trazo [&_path]:[stroke-dasharray:1]" />
            </span>
          </h1>
          {descripcion ? <div className="text-muted-foreground max-w-prose">{descripcion}</div> : null}
        </div>
        {acciones ? <div className="flex shrink-0 flex-wrap gap-2">{acciones}</div> : null}
      </div>
    </header>
  )
}
