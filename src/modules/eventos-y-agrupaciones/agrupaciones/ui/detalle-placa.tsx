import { SelloIniciales } from "@/shared/components/sello-iniciales"
import type { AgrupacionAdmin } from "../model/agrupacion"

/** Lo que la placa no dice: hora exacta y quién ya calificó. */
export function DetallePlaca({
  agrupacion: a,
  hora,
  total,
}: {
  agrupacion: AgrupacionAdmin
  hora: string
  total: number
}) {
  const jurados = a.jurados ?? []
  const faltan = Math.max(total - a.calificaciones, 0)
  return (
    <span className="flex flex-col gap-2">
      <span className="flex items-center gap-2">
        <span className="rounded-full bg-[#FFC603] px-2 py-0.5 font-mono text-xs font-bold text-[#0D2436]">{hora}</span>
        <span className="text-xs">hora estimada de salida</span>
      </span>
      {a.descalificada ? (
        <span className="font-bold text-[#FF6B6B]">
          Descalificada{a.motivoDescalificacion ? `: ${a.motivoDescalificacion}` : ""}
        </span>
      ) : jurados.length > 0 ? (
        <span className="flex flex-col gap-1">
          <span className="text-xs font-bold text-[#01B1EE]">Ya calificaron</span>
          <span className="flex flex-wrap gap-1.5">
            {jurados.map((n) => (
              <span
                key={n}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 py-0.5 pr-2 pl-0.5 text-xs"
              >
                <SelloIniciales nombre={n} className="size-6" />
                {n}
              </span>
            ))}
          </span>
          {faltan > 0 && <span className="text-xs text-[#FFC603]">Faltan {faltan}</span>}
        </span>
      ) : (
        <span className="text-xs text-[#FFC603]">Ningún jurado ha calificado todavía</span>
      )}
    </span>
  )
}
