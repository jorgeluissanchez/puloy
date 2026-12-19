import type { CSSProperties } from "react"
import { cn } from "@/shared/lib/utils"
import type { NotaCriterio } from "../model/calificacion-admin"

/** Bajas en azul, medias en amarillo, altas en verde: todas con texto institucional (AA). */
function colorDeNota(valor: number) {
  if (valor <= 3) return "#01B1EE"
  if (valor <= 6) return "#FFC603"
  return "#01A934"
}

// Círculo a mano: no cierra del todo redondo.
const CUENTA =
  "M20 3.5c9.6-.4 16.7 7.4 16.4 16.6-.3 9.4-7.6 16.6-16.8 16.4C10.4 36.3 3.3 29 3.6 19.6 3.9 10.6 10.7 3.9 20 3.5Z"

/** Notas por criterio como cuentas de color; el criterio aparece al pasar o enfocar. */
export function CuentasNotas({
  notas,
  nombre,
  tachadas,
}: {
  notas: readonly NotaCriterio[]
  nombre: string
  tachadas: boolean
}) {
  return (
    <div className="w-fit">
      <ul className="flex flex-wrap gap-1.5" aria-label={`Notas de ${nombre}`}>
        {notas.map((n, i) => (
          <li
            key={n.criterio}
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- el tooltip del criterio debe abrirse con el teclado
            tabIndex={0}
            aria-label={`${n.criterio} (${n.peso} %): ${n.valor}`}
            className="group/cuenta cuenta-cae relative grid size-10 place-items-center rounded-full"
            style={{ animationDelay: `${300 + i * 70}ms` } as CSSProperties}
          >
            <svg viewBox="0 0 40 40" aria-hidden className="absolute inset-0 size-full">
              <path d={CUENTA} fill={colorDeNota(n.valor)} stroke="#102335" strokeWidth={1.6} />
              <path
                d="M11 14c1.4-3 4-4.8 7-5.2"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeOpacity={0.85}
              />
            </svg>
            <span
              aria-hidden
              className={cn("text-institucional relative text-sm font-black tabular-nums", tachadas && "line-through")}
            >
              {n.valor}
            </span>
            <span
              role="tooltip"
              className="bg-institucional pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-48 -translate-x-1/2 rounded-md px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover/cuenta:opacity-100 group-focus-visible/cuenta:opacity-100"
            >
              {n.criterio} · {n.peso} %
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
