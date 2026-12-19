import type { ReactNode } from "react"
import { cn } from "@/shared/lib/utils"

// Placa de borde irregular, estirada al tamaño del chip (mismo espíritu que la placa del BotonSello).
const PLACA = "M3 9 Q20 2 50 4 T97 6 Q100 50 97 92 Q60 98 30 95 T3 93 Q0 50 3 9 Z"

interface Props {
  activo: boolean
  onClick: () => void
  children: ReactNode
  icono?: ReactNode
  /** Relleno al estar activo y color del contorno/ícono. */
  color?: string
  /** Texto sobre el relleno activo (AA con `color`). */
  colorTexto?: string
  className?: string
}

/** Ficha de filtro con forma de placa dibujada: contorno a mano inactiva, rellena y con un vaivén al activarse. */
export function ChipPlaca({
  activo,
  onClick,
  children,
  icono,
  color = "#102335",
  colorTexto = "#FFFFFF",
  className,
}: Props) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={cn(
        "chip-placa relative isolate inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl px-4 font-sans text-base font-semibold whitespace-nowrap",
        className,
      )}
      style={{ color: activo ? colorTexto : "#102335" }}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 -z-10 size-full">
        <path
          d={PLACA}
          fill={activo ? color : "#FFFFFF"}
          stroke="#0D2436"

          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {icono ? (
        <span className="inline-grid" style={{ color: activo ? colorTexto : color }}>
          {icono}
        </span>
      ) : null}
      {children}
    </button>
  )
}
