import { BotonContorno } from "@/shared/components/boton-contorno"
import { cn } from "@/shared/lib/utils"
import type { Criterio } from "../model/puntaje"
import { colorNota } from "./selector-nota"

/** Una nota en la revisión o en la calificación enviada. Con `onIr`, editable; sin nota, en rojo y tocable. */
export function FilaRevision({
  criterio,
  nota,
  error,
  tachada = false,
  onIr,
}: {
  criterio: Criterio
  nota: number | null | undefined
  error?: string
  tachada?: boolean
  onIr?: () => void
}) {
  const conNota = nota !== null && nota !== undefined
  const faltante = !conNota && onIr
  return (
    <li className="grid gap-1 border-b-2 border-dashed border-[#0D2436]/25 pb-2 last:border-0">
      <div className="relative flex items-center gap-3">
        <span
          className={cn(
            "grid size-12 shrink-0 place-items-center rounded-xl border-[2.5px] text-xl font-black tabular-nums",
            faltante ? "border-[#E10600] text-[#E10600]" : "border-[#0D2436]",
            tachada && "line-through",
          )}
          style={conNota ? { background: colorNota(nota).fondo, color: colorNota(nota).texto } : undefined}
        >
          {conNota ? nota : "–"}
        </span>
        {faltante ? (
          <button
            type="button"
            onClick={onIr}
            className="grid min-h-11 min-w-0 flex-1 cursor-pointer text-left text-base font-bold text-[#E10600] after:absolute after:inset-0"
          >
            <span>{criterio.nombre}</span>
            <span className="text-sm underline">Sin nota · toca para calificar</span>
          </button>
        ) : (
          <>
            <span className="grid min-w-0 flex-1">
              <span className={cn("text-institucional text-base font-bold", tachada && "line-through")}>
                {criterio.nombre}
              </span>
              <span className="text-tradicion text-sm font-bold">Vale {criterio.peso} %</span>
            </span>
            {onIr ? (
              <BotonContorno onClick={onIr} aria-label={`Cambiar ${criterio.nombre}`}>
                Cambiar
              </BotonContorno>
            ) : null}
          </>
        )}
      </div>
      {error ? <p className="font-titulo text-tradicion text-base tracking-wide">{error}</p> : null}
    </li>
  )
}
