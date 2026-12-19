import type { CSSProperties } from "react"
import { cn } from "@/shared/lib/utils"

// Siluetas de ficha (20 × 26) un poco distintas: se alternan por índice como las mini placas de Categorías.
const SILUETAS = [
  "M2.5 3c5-1.5 11-1.2 15 .2.8 6.5.6 13-.4 19.6-5 1.2-10 1.1-14.6-.2C1.6 16 1.7 9.5 2.5 3Z",
  "M3 2.6c4.6-.8 9.8-.9 14.4.4.6 6.8.9 13.4-.2 19.8-4.8 1.4-9.8 1-14.4-.1C2 16.2 2.2 9.4 3 2.6Z",
  "M2.2 3.4c5.2-1.2 10.4-1.4 15.4-.6 1 6.6.4 13.4-.6 20-4.8.8-9.8.8-14.2-.4C1.8 15.8 1.4 9.6 2.2 3.4Z",
]

const TAMANOS = {
  sm: { ficha: "h-[1.15rem] w-3.5", solape: "-ml-[3px] first:ml-0", texto: "text-xs" },
  md: { ficha: "h-6 w-[1.15rem]", solape: "-ml-1 first:ml-0", texto: "text-sm" },
} as const

/**
 * Avance como fichas de tinta apiladas (una por jurado o unidad): rellenas las hechas, blancas las que faltan.
 * Con muchas unidades (más de 12) se usan fichas pequeñas y pasan a varias filas.
 */
export function FichasProgreso({
  hechas,
  total,
  unidad,
  relleno = "#0D2436",
  tamano,
  iniciales,
  className,
}: {
  hechas: number
  total: number
  /** Cierra la etiqueta accesible: «2 de 5 jurados calificaron». */
  unidad: string
  /** Color de las fichas rellenas; sobre placas oscuras o rojas, blanco o amarillo. */
  relleno?: string
  tamano?: keyof typeof TAMANOS
  iniciales?: readonly string[]
  className?: string
}) {
  const t = TAMANOS[tamano ?? (total > 12 ? "sm" : "md")]
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-2 gap-y-1", className)}>
      <span className="sr-only">{`${hechas} de ${total} ${unidad}`}</span>
      <span aria-hidden className="flex flex-wrap items-center gap-y-1 pl-1">
        {Array.from({ length: total }, (_, i) => {
          const llena = i < hechas
          return (
            <svg
              // oxlint-disable-next-line react/no-array-index-key -- fichas fijas por posición
              key={i}
              viewBox="0 0 20 26"
              aria-hidden
              className={cn("overflow-visible", t.ficha, t.solape)}
              style={{ rotate: `${((i * 7) % 5) * 3.5 - 7}deg` } as CSSProperties}
            >
              <path d={SILUETAS[i % SILUETAS.length]} fill="#FFFFFF" stroke="#0D2436" strokeWidth="1.8" />
              {llena ? (
                <path
                  d={SILUETAS[i % SILUETAS.length]}
                  fill={relleno}
                  stroke="#0D2436"
                  strokeWidth="1.8"
                  className="ficha-llena"
                  style={{ animationDelay: `${120 + i * 70}ms` } as CSSProperties}
                />
              ) : null}
              {llena && iniciales?.[i] && tamano !== "sm" ? (
                <text
                  x="10"
                  y="17"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="800"
                  fill={relleno === "#0D2436" ? "#FFFFFF" : "#0D2436"}
                >
                  {iniciales[i]}
                </text>
              ) : null}
            </svg>
          )
        })}
      </span>
      <span aria-hidden className={cn("font-semibold whitespace-nowrap tabular-nums", t.texto)}>
        {hechas} de {total}
      </span>
    </span>
  )
}
