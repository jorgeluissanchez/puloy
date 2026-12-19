import { Ban, CircleCheck, Clock3, RotateCcw, type LucideIcon } from "lucide-react"
import { cn } from "@/shared/lib/utils"
import { etiquetaDeEstado, type EstadoAgrupacion } from "../model/estado"

const estilos: Record<EstadoAgrupacion, { clase: string; Icono: LucideIcon }> = {
  pendiente: { clase: "border-alegria bg-[#FFF6CC] text-institucional", Icono: Clock3 },
  enviada: { clase: "border-rio bg-[#E4F1FC] text-institucional", Icono: CircleCheck },
  anulada: { clase: "border-input bg-muted text-institucional", Icono: RotateCcw },
  descalificada: { clase: "border-destructive bg-destructive text-destructive-foreground", Icono: Ban },
}

export function InsigniaEstado({ estado }: { estado: EstadoAgrupacion }) {
  const { clase, Icono } = estilos[estado]
  return (
    <span
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold",
        clase,
      )}
    >
      <Icono className="size-3.5" aria-hidden />
      <span>{etiquetaDeEstado(estado)}</span>
    </span>
  )
}
