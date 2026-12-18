import { cn } from "@/shared/lib/utils"
import { etiquetaDeEstado, type EstadoAgrupacion } from "../model/estado"

const tonos: Record<EstadoAgrupacion, string> = {
  pendiente: "bg-aviso text-aviso-foreground",
  enviada: "bg-info text-info-foreground",
  anulada: "bg-muted text-muted-foreground",
  descalificada: "bg-destructive text-destructive-foreground",
}

export function InsigniaEstado({ estado }: { estado: EstadoAgrupacion }) {
  return (
    <span className={cn("inline-flex h-6 items-center rounded-full px-3 text-xs font-semibold", tonos[estado])}>
      {etiquetaDeEstado(estado)}
    </span>
  )
}
