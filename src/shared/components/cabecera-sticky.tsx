import type { Route } from "next"
import type { MouseEvent, ReactNode } from "react"
import { cn } from "@/shared/lib/utils"
import { BotonVolverRedondo } from "./boton-contorno"

interface Props {
  titulo: ReactNode
  volver: { href: Route; etiqueta: string; onClick?: (evento: MouseEvent<HTMLAnchorElement>) => void }
  /** Placa del número de salida, con la tinta de su categoría. */
  placa?: { numero: number; fondo: string; texto: string }
  /** Línea pequeña bajo el título (categoría, descripción). */
  detalle?: ReactNode
  acciones?: ReactNode
  /** Ancho del contenido, el mismo de la página para que quede alineado. */
  ancho?: string
}

/** Cabecera sticky pegada arriba: en celular, barra compacta con borde; desde md, placa y nombre grandes sin borde. */
export function CabeceraSticky({ titulo, volver, placa, detalle, acciones, ancho = "max-w-6xl" }: Props) {
  return (
    <header className="sticky top-0 z-30 -mx-[max(1rem,env(safe-area-inset-left))] -mt-[calc(1.25rem+env(safe-area-inset-top))] border-b-[3px] border-[#0D2436] bg-white md:border-b-0 px-[max(1rem,env(safe-area-inset-left))] pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 md:-mx-6 md:-mt-[calc(1.5rem+env(safe-area-inset-top))] md:px-6 md:pt-[calc(1.25rem+env(safe-area-inset-top))] md:pb-4 lg:-mx-10 lg:px-10">
      <div className={cn("mx-auto flex w-full flex-wrap items-center gap-3 sm:flex-nowrap md:gap-4", ancho)}>
        <BotonVolverRedondo href={volver.href} etiqueta={volver.etiqueta} onClick={volver.onClick} />
        {placa ? (
          <span
            aria-label={`Número de salida ${placa.numero}`}
            className="font-titulo grid size-11 shrink-0 -rotate-3 place-items-center rounded-[0.9rem_0.7rem_0.9rem_0.6rem] border-[3px] border-[#0D2436] text-2xl leading-none tabular-nums shadow-[2px_2px_0_#0D2436] md:size-16 md:rounded-[1rem_0.8rem_1rem_0.7rem] md:text-4xl md:shadow-[3px_3px_0_#0D2436]"
            style={{ background: placa.fondo, color: placa.texto }}
          >
            {placa.numero}
          </span>
        ) : null}
        <div className="grid min-w-0 flex-1 basis-0 justify-items-start">
          <h1 className="font-titulo mb-0 line-clamp-2 py-0.5 text-xl leading-[1.15] text-balance sm:text-2xl md:text-h2">
            {titulo}
          </h1>
          {detalle ? <div className="truncate text-sm md:text-base">{detalle}</div> : null}
        </div>
        {acciones ? (
          <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:shrink-0 sm:justify-end">{acciones}</div>
        ) : null}
      </div>
    </header>
  )
}
