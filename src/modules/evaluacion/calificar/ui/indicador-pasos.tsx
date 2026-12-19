import { cn } from "@/shared/lib/utils"
import type { Criterio, Notas } from "../model/puntaje"
import { colorNota } from "./selector-nota"

function Banderin({ relleno, actual, className }: { relleno: string | null; actual: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 32 40" aria-hidden className={cn("h-10 w-8 overflow-visible", className)}>
      <path
        d="M3 3.5c8.6-.9 17.4-.8 26 .2-.9 9.6-1 19.3-.3 28.8L16 37.4 3.4 32.6C4 23 4 13 3 3.5Z"
        fill={relleno ?? "#FFFFFF"}
        stroke="#0D2436"
        strokeWidth={actual ? 3.4 : 2.2}
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Guirnalda de banderines: uno por criterio, lleno con el color de su nota; el último lleva a revisar. */
export function IndicadorPasos({
  criterios,
  notas,
  paso,
  onIr,
}: {
  criterios: readonly Criterio[]
  notas: Notas
  paso: number
  onIr: (paso: number) => void
}) {
  return (
    <nav aria-label="Pasos de la calificación" className="overflow-x-auto">
      <ol className="flex min-w-max items-start gap-1 px-1 pt-1">
        {criterios.map((criterio, i) => {
          const nota = notas[criterio.id]
          const conNota = nota !== null && nota !== undefined
          return (
            <li key={criterio.id}>
              <button
                type="button"
                onClick={() => onIr(i)}
                aria-current={paso === i ? "step" : undefined}
                aria-label={`Criterio ${i + 1}: ${criterio.nombre}${conNota ? `, nota ${nota}` : ", sin nota"}`}
                className={cn(
                  "relative grid min-h-12 min-w-11 cursor-pointer place-items-center transition-transform motion-reduce:transition-none",
                  paso === i ? "-translate-y-0.5 scale-110" : "hover:-rotate-6",
                )}
              >
                <Banderin relleno={conNota ? colorNota(nota).fondo : null} actual={paso === i} />
                <span
                  className="absolute top-2 text-sm font-black tabular-nums"
                  style={{ color: conNota ? colorNota(nota).texto : "#0D2436" }}
                >
                  {conNota ? nota : i + 1}
                </span>
              </button>
            </li>
          )
        })}
        <li>
          <button
            type="button"
            onClick={() => onIr(criterios.length)}
            aria-current={paso === criterios.length ? "step" : undefined}
            className={cn(
              "font-titulo text-institucional ml-1 min-h-12 cursor-pointer rounded-lg border-[2.5px] border-[#0D2436] px-3 text-base shadow-[2px_2px_0_#0D2436]",
              paso === criterios.length ? "bg-[#FFC603]" : "bg-white",
            )}
          >
            Ir a revisar
          </button>
        </li>
      </ol>
    </nav>
  )
}
