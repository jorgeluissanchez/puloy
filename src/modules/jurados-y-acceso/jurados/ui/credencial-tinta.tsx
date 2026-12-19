import type { CSSProperties, ReactNode } from "react"
import { MarcoTinta } from "@/shared/components/marco-tinta"
import { prng } from "@/shared/lib/trazos-placa"
import { cn } from "@/shared/lib/utils"

const NOCHE = "#0D2436"
const CINTA = "M14 0c3 14 9 26 18 34M66 0c-3 14-9 26-18 34"

/**
 * Gafete colgado: contorno de tinta con silueta por semilla, cinta del color del jurado con su ojal
 * y una rotación leve alterna. En hover se balancea (sin movimiento con reduced-motion).
 */
export function CredencialTinta({
  semilla,
  color,
  etiqueta,
  children,
  className,
}: {
  semilla: string
  color: string
  etiqueta: string
  children: ReactNode
  className?: string
}) {
  const giro = (prng(`${semilla}:giro`)() * 3 - 1.5).toFixed(2)
  return (
    <article
      aria-label={etiqueta}
      className={cn("gafete-colgado relative isolate grid pt-6", className)}
      style={{ "--giro": `${giro}deg` } as CSSProperties}
    >
      <svg
        viewBox="0 0 80 50"
        aria-hidden
        className="pointer-events-none absolute top-0 left-1/2 h-[3.25rem] w-20 -translate-x-1/2"
      >
        <path d={CINTA} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
        <path d={CINTA} fill="none" stroke={NOCHE} strokeWidth={1.6} strokeDasharray="1 5" opacity={0.5} />
        <path
          d="M25.5 33.5c9.6-1.4 19.4-1.3 29 .2.6 4.4.4 8.6-.4 12.8-9.4 1.2-18.8 1.2-28.2 0-.8-4.4-1-8.6-.4-13Z"
          fill={color}
          stroke={NOCHE}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <path d="M33 39.8c4.6-.6 9.4-.6 14 .1" fill="none" stroke={NOCHE} strokeWidth={2.8} strokeLinecap="round" />
      </svg>
      <MarcoTinta semilla={semilla} amplitud={0.3} altoEstimado={280} className="grid content-start gap-4">
        {children}
      </MarcoTinta>
    </article>
  )
}
