import Image from "next/image"
import type { CSSProperties } from "react"
import cajas from "../../../public/ilustraciones/afiche/capas/cajas.json"
import { cn } from "@/shared/lib/utils"

export type IdCapa = keyof typeof cajas

/** Una capa vectorial suelta del afiche con su tamaño intrínseco: el navegador reserva la caja desde el SSR. */
export function CapaAfiche({
  id,
  alt = "",
  className,
  style,
  preload,
}: {
  id: IdCapa
  alt?: string
  className?: string
  style?: CSSProperties
  preload?: boolean
}) {
  const k = cajas[id]
  return (
    <Image
      src={`/ilustraciones/afiche/capas/${id}.svg`}
      alt={alt}
      width={k.w}
      height={k.h}
      unoptimized
      preload={preload}
      draggable={false}
      className={cn("h-auto select-none", className)}
      style={style}
    />
  )
}
