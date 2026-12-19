import type { Route } from "next"
import type { ReactNode } from "react"
import { cn } from "@/shared/lib/utils"
import { BotonVolver } from "./boton-contorno"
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
    <header className="relative isolate grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
      {personaje ? (
        <CapaAfiche
          id={personaje}
          className="animate-aparecer absolute right-0 bottom-0 -z-10 hidden w-36 sm:block lg:w-44"
        />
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
        {acciones || volver ? (
          <div className={cn("flex max-w-full flex-wrap gap-2", volver && !acciones && "max-sm:order-first")}>
            {volver ? <BotonVolver href={volver.href} destino={volver.texto} /> : null}
            {acciones}
          </div>
        ) : null}
      </div>
    </header>
  )
}
