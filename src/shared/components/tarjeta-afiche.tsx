import type { Route } from "next"
import Link from "next/link"
import { ViewTransition, type ReactNode } from "react"
import { cn } from "@/shared/lib/utils"
import { CapaAfiche, type IdCapa } from "./capa-afiche"

interface Props {
  id: string
  nombre: string
  fecha: string
  href: Route
  abierta: boolean
  accion?: ReactNode
  destacada?: boolean
  /** Desde md, un recorte del afiche (torito, perro, mariposa, garabatos) en lugar de la escena completa. */
  recorte?: IdCapa
  /** Desde md, más alta: el evento abierto o el próximo en la grilla de mampostería. */
  alta?: boolean
}

/** Tarjeta de evento minimalista: el afiche a sangre y el texto encima. */
export function TarjetaAfiche({
  id,
  nombre,
  fecha,
  href,
  abierta,
  accion,
  destacada = false,
  recorte,
  alta = false,
}: Props) {
  return (
    <article
      className={cn(
        "group relative isolate grid overflow-hidden rounded-2xl text-white shadow-sm",
        destacada ? "min-h-64 md:min-h-80" : "min-h-52",
        recorte && "md:bg-institucional",
        recorte && (alta ? "md:min-h-[26rem]" : "md:min-h-60"),
      )}
    >
      <CapaAfiche
        id="escena"
        className={cn(
          "absolute inset-0 -z-20 size-full object-cover object-[50%_18%] transition-transform duration-700 group-hover:scale-105",
          recorte && "md:hidden",
        )}
      />
      {recorte ? (
        <CapaAfiche
          id={recorte}
          className="absolute -top-[6%] -right-[8%] -z-20 hidden h-[115%] w-auto max-w-none rotate-[-4deg] object-contain transition-transform duration-700 group-hover:scale-105 group-hover:rotate-0 md:block"
        />
      ) : null}
      <div
        aria-hidden
        className="from-institucional via-institucional/80 absolute inset-0 -z-10 bg-gradient-to-t to-transparent"
      />
      <span
        className={cn(
          "absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-bold",
          abierta ? "bg-sostenibilidad text-institucional" : "bg-white/85 text-institucional",
        )}
      >
        {abierta ? "Abierta" : "Cerrada"}
      </span>
      <div className="flex items-end justify-between gap-3 self-end p-5">
        <div className="grid gap-1">
          <span className="text-sm font-semibold text-white/90">{fecha}</span>
          <ViewTransition name={`evento-${id}`} share="morph" default="none">
            <Link
              href={href}
              className={cn(
                "font-titulo leading-none after:absolute after:inset-0",
                destacada ? "text-4xl md:text-5xl" : "text-3xl",
              )}
            >
              {nombre}
            </Link>
          </ViewTransition>
        </div>
        {accion ? <div className="relative z-10 shrink-0">{accion}</div> : null}
      </div>
    </article>
  )
}
