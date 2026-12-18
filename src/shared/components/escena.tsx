import Image from "next/image"
import type { ReactNode } from "react"
import { cn } from "@/shared/lib/utils"

/** Imágenes de `public/imagenes` (créditos en `public/imagenes/CREDITOS.md`). */
export const imagenesEscena = {
  telon: "/imagenes/telon-trompeta.webp",
  escenario: "/imagenes/escenario-luces.webp",
  confeti: "/imagenes/lluvia-confeti.webp",
} as const

interface Props {
  imagen: string
  children: ReactNode
  className?: string
  prioridad?: boolean
  haces?: boolean
}

/** Fondo de noche de concierto: foto oscurecida, haces de luz y grano de película. Decorativo. */
export function EscenaNocturna({ imagen, children, className, prioridad = false, haces = true }: Props) {
  return (
    <div className={cn("bg-institucional relative isolate overflow-hidden text-white", className)}>
      <Image src={imagen} alt="" fill sizes="100vw" priority={prioridad} className="-z-20 object-cover opacity-70" />
      <div
        aria-hidden
        className="from-institucional via-institucional/70 to-institucional/10 absolute inset-0 -z-10 bg-gradient-to-t"
      />
      {haces ? <Haces /> : null}
      <div aria-hidden className="grano absolute inset-0 -z-10" />
      {children}
    </div>
  )
}

function Haces() {
  return (
    <div aria-hidden className="absolute inset-x-0 -top-10 -z-10 flex h-[140%] justify-around opacity-40">
      <span className="animate-haz from-alegria/60 block h-full w-24 origin-top bg-gradient-to-b to-transparent blur-2xl" />
      <span className="animate-haz from-tradicion/60 block h-full w-20 origin-top bg-gradient-to-b to-transparent blur-2xl [animation-delay:-3s]" />
      <span className="animate-haz from-rio/60 block h-full w-24 origin-top bg-gradient-to-b to-transparent blur-2xl [animation-delay:-5s]" />
    </div>
  )
}

const coloresConfeti = ["bg-tradicion", "bg-alegria", "bg-rio", "bg-sostenibilidad", "bg-white"] as const

/** Lluvia de papelillo para celebrar; posiciones deterministas para no romper la hidratación. */
export function Papelillo({ cantidad = 18 }: { cantidad?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: cantidad }, (_, i) => (
        <span
          key={i}
          className={cn("animate-confeti absolute -top-4 block h-3 w-1.5 rounded-sm", coloresConfeti[i % 5])}
          style={{
            left: `${(i * 37) % 100}%`,
            animationDelay: `${((i * 0.73) % 3).toFixed(2)}s`,
            animationDuration: `${2.6 + ((i * 0.41) % 1.8)}s`,
          }}
        />
      ))}
    </div>
  )
}
