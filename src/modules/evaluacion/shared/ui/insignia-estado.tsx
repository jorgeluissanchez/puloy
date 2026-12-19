import { Ban, CircleCheck, Clock3, RotateCcw, type LucideIcon } from "lucide-react"
import { cn } from "@/shared/lib/utils"
import { etiquetaDeEstado, type EstadoAgrupacion } from "../model/estado"

// Sellos de tinta, sin pastel: contorno noche, sombra de bloque y el color vivo solo donde informa.
const estilos: Record<EstadoAgrupacion, { clase: string; Icono: LucideIcon }> = {
  pendiente: { clase: "border-[#0D2436] bg-white text-[#0D2436] -rotate-2", Icono: Clock3 },
  enviada: { clase: "border-[#0D2436] bg-[#01A934] text-[#0D2436] rotate-2", Icono: CircleCheck },
  anulada: { clase: "border-dashed border-[#0D2436] bg-white text-[#0D2436] -rotate-1", Icono: RotateCcw },
  descalificada: { clase: "border-[#E10600] bg-white text-[#E10600] -rotate-3", Icono: Ban },
}

export function InsigniaEstado({ estado }: { estado: EstadoAgrupacion }) {
  const { clase, Icono } = estilos[estado]
  return (
    <span
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border-[2.5px] px-2 text-xs font-black shadow-[2px_2px_0_#0D2436]",
        clase,
      )}
    >
      <Icono className="size-3.5" strokeWidth={2.75} aria-hidden />
      <span>{etiquetaDeEstado(estado)}</span>
    </span>
  )
}
