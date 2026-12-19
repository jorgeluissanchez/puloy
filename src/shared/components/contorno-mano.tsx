import { generarPlaca } from "@/shared/lib/trazos-placa"
import { cn } from "@/shared/lib/utils"

// Silueta por defecto: dos pasadas de rotulador casi superpuestas.
const PASADA_1 = "M2.5 3 Q30 1.2 60 2.4 T97.6 2.8 Q99 40 98 70 T97.2 97.4 Q60 98.8 30 97.6 T2.4 97 Q1 60 2 30 T2.5 3 Z"
const PASADA_2 =
  "M3.2 2.2 Q40 3 70 1.8 T98.4 3.6 Q97.6 30 98.6 60 T98 98.2 Q70 97 40 98.4 T1.8 98.2 Q2.6 70 1.6 40 T3.2 2.2 Z"

/**
 * Contorno dibujado a mano para tarjetas: va dentro de un contenedor `relative isolate`.
 * Con `semilla` (el id de la agrupación) la silueta y el grosor son propios y estables.
 */
export function ContornoMano({
  color = "#0D2436",
  semilla,
  className,
}: {
  color?: string
  semilla?: string
  className?: string
}) {
  const placa = semilla ? generarPlaca(semilla) : null
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-10 size-full", className)}
    >
      <path
        d={placa?.silueta ?? PASADA_1}
        fill="#FFFFFF"
        stroke={color}
        strokeWidth={placa?.grosor ?? 2.6}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={PASADA_2}
        fill="none"
        stroke="#0D2436"
        strokeWidth={1}
        strokeDasharray="36 10 14 8"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
