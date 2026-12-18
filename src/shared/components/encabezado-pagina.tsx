import type { Route } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { ChevronLeft } from "lucide-react"
import { cn } from "@/shared/lib/utils"
import { EscenaNocturna, imagenesEscena } from "./escena"

interface Props {
  titulo: string
  volver?: { href: Route; texto: string }
  descripcion?: ReactNode
  acciones?: ReactNode
  /** Cabecera con foto de escenario: solo en portadas (lista de eventos, evento, ranking). */
  escena?: boolean
}

export function EncabezadoPagina({ titulo, volver, descripcion, acciones, escena = false }: Props) {
  const contenido = (
    <header className={cn("grid gap-2", escena && "animate-entrada relative px-5 pt-16 pb-6 md:px-8 md:pt-24 md:pb-8")}>
      {volver ? (
        <Link
          href={volver.href}
          className={cn(
            "inline-flex w-fit items-center gap-1 text-sm hover:underline",
            escena ? "text-white/80" : "text-muted-foreground",
          )}
        >
          <ChevronLeft className="size-4" aria-hidden />
          {volver.texto}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className={cn(escena && "text-white drop-shadow-[0_2px_12px_rgb(0_0_0/0.5)] md:text-[3rem]")}>{titulo}</h1>
        {acciones}
      </div>
      {descripcion ? <div className={escena ? "text-white/85" : "text-muted-foreground"}>{descripcion}</div> : null}
    </header>
  )
  if (!escena) return contenido
  return (
    <EscenaNocturna imagen={imagenesEscena.escenario} prioridad className="-mx-4 -mt-4 md:mx-0 md:mt-0 md:rounded-3xl">
      {contenido}
      <div aria-hidden className="cinta-carnaval hidden h-1.5 w-full md:block" />
    </EscenaNocturna>
  )
}
