import Image from "next/image"
import type { CSSProperties } from "react"
import cajas from "../../../../../public/ilustraciones/afiche/capas/cajas.json"
import { cn } from "@/shared/lib/utils"

export type IdCapa = keyof typeof cajas

/**
 * Posiciones fijas alrededor del formulario (en % de la columna de marca), equilibradas a cada lado y con margen
 * del borde. Tamaños como en el afiche a pantalla completa (≈ 90–160 px a 1366); las \`escritorio\` solo
 * en pantallas anchas: en estrecho se quitan mariposas, no se achican.
 */
export const ORBITA: {
  id: IdCapa
  lado: "left" | "right"
  borde: string
  top: string
  ancho: string
  giro: number
  escritorio?: boolean
}[] = [
  { id: "mariposa-01", lado: "right", borde: "2.5%", top: "6%", ancho: "clamp(5rem,7.4vw,10rem)", giro: 8 },
  {
    id: "mariposa-06",
    lado: "right",
    borde: "2.5%",
    top: "42%",
    ancho: "clamp(4.5rem,6.6vw,8rem)",
    giro: -6,
    escritorio: true,
  },
  { id: "mariposa-07", lado: "right", borde: "2.5%", top: "72%", ancho: "clamp(5.5rem,8.6vw,11rem)", giro: 4 },
  { id: "mariposa-02", lado: "left", borde: "2.5%", top: "9%", ancho: "clamp(5rem,7.8vw,10rem)", giro: -4 },
  {
    id: "mariposa-05",
    lado: "left",
    borde: "2.5%",
    top: "44%",
    ancho: "clamp(5.5rem,8.4vw,11rem)",
    giro: 6,
    escritorio: true,
  },
  { id: "mariposa-10", lado: "left", borde: "2.5%", top: "78%", ancho: "clamp(4.5rem,6.6vw,8rem)", giro: -8 },
]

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

/** En vertical las mariposas acompañan a la escena, a sus lados, donde queda aire. */
export const ORBITA_VERTICAL: { id: IdCapa; lado: "left" | "right"; top: string; giro: number }[] = [
  { id: "mariposa-02", lado: "left", top: "18%", giro: -6 },
  { id: "mariposa-07", lado: "right", top: "58%", giro: 6 },
]
