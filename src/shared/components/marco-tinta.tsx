import type { CSSProperties, ElementType, ReactNode } from "react"
import { generarPlaca } from "@/shared/lib/trazos-placa"
import { cn } from "@/shared/lib/utils"

const NOCHE = "#0D2436"
const MARGEN_PX = 16

/**
 * Tarjeta con un solo contorno de tinta orgánico y área segura: el padding de cada lado es lo que entra la
 * onda (en % del lado, con `altoEstimado` para los verticales) más el grosor y 16 px. Onda suave por defecto.
 * Marca `.marco-tinta` para el e2e de área segura.
 */
export function MarcoTinta({
  semilla,
  as: Etiqueta = "div",
  amplitud = 0.4,
  altoEstimado = 320,
  color = NOCHE,
  relleno = "#FFFFFF",
  decoracion,
  className,
  style,
  children,
  ...resto
}: {
  semilla: string
  as?: ElementType
  amplitud?: number
  altoEstimado?: number
  color?: string
  relleno?: string
  /** Trazos dentro del mismo viewBox 100 × 100, entre el relleno y la tinta del borde (tramas, sombras). */
  decoracion?: ReactNode
  className?: string
  style?: CSSProperties
  children: ReactNode
} & Record<`aria-${string}`, string | undefined> & { id?: string }) {
  const placa = generarPlaca(semilla, amplitud)
  const vertical = (pct: number) => `${Math.round((pct * altoEstimado) / 100 + placa.grosor + MARGEN_PX)}px`
  const horizontal = (pct: number) => `calc(${pct}% + ${placa.grosor + MARGEN_PX}px)`
  return (
    <Etiqueta
      {...resto}
      className={cn("marco-tinta relative isolate", className)}
      style={{
        paddingTop: vertical(placa.seguro.arriba),
        paddingBottom: vertical(placa.seguro.abajo),
        paddingLeft: horizontal(placa.seguro.izquierda),
        paddingRight: horizontal(placa.seguro.derecha),
        ...style,
      }}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
        className="marco-tinta-borde pointer-events-none absolute inset-0 -z-10 size-full"
      >
        <path d={placa.silueta} fill={relleno} />
        {decoracion}
        <path
          d={placa.silueta}
          fill="none"
          stroke={color}
          strokeWidth={placa.grosor}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {children}
    </Etiqueta>
  )
}
