import type { CSSProperties, ReactNode } from "react"
import { cn } from "@/shared/lib/utils"
import { CapaAfiche } from "./capa-afiche"

const BORDE = "M4 6C30 3 70 4.5 96 3.5c1.5 30 1 60-1 92-30 1.5-62 1-91-1C2.5 66 3 36 4 6Z"
// Cuatro pasadas desfasadas: cada una pinta sus tramos y deja hueco a las otras.
const PASADAS = [
  { color: "#E10600", offset: 0 },
  { color: "#FFC603", offset: 46 },
  { color: "#01B1EE", offset: 92 },
  { color: "#01A934", offset: 138 },
]
const BANDERINES = ["#E10600", "#FFC603", "#01B1EE", "#01A934", "#E10600", "#FFC603", "#01B1EE"]
const CONFETI = [
  { x: "12%", y: "30%", c: "#E10600", r: 20 },
  { x: "86%", y: "26%", c: "#01B1EE", r: -30 },
  { x: "18%", y: "78%", c: "#01A934", r: 45 },
  { x: "80%", y: "70%", c: "#FFC603", r: 10 },
  { x: "66%", y: "18%", c: "#01A934", r: -15 },
  { x: "30%", y: "16%", c: "#FFC603", r: 60 },
]

/**
 * Contorno de guirnalda: trazo discontinuo a mano con los colores del afiche. Corre alrededor de la tarjeta
 * en hover o foco (`.con-guirnalda`); con reduced-motion no se mueve.
 */
export function ContornoGuirnalda({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-10 size-full overflow-visible", className)}
    >
      <path d={BORDE} fill="#FFFFFF" />
      {PASADAS.map((p) => (
        <path
          key={p.color}
          d={BORDE}
          fill="none"
          stroke={p.color}
          strokeWidth={3.6}
          strokeLinecap="round"
          strokeDasharray="30 8 8 138"
          style={{ "--o": p.offset } as CSSProperties}
          vectorEffect="non-scaling-stroke"
          className="guirnalda-tramo"
        />
      ))}
    </svg>
  )
}

/** Tarjeta de «Crear …»: guirnalda animada, banderines, confeti dentro del contorno y una mariposa posada. */
export function TarjetaCrear({
  titulo,
  texto,
  icono,
  onClick,
  className,
}: {
  titulo: string
  texto?: string
  icono: ReactNode
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "con-guirnalda group/crear text-institucional relative isolate grid w-full cursor-pointer place-content-center justify-items-center gap-3 px-6 pt-14 pb-8 text-center outline-none",
        className,
      )}
    >
      <ContornoGuirnalda />
      <svg viewBox="0 0 140 26" aria-hidden className="absolute top-3 left-1/2 -z-[5] h-10 w-60 -translate-x-1/2">
        <path d="M2 4c45 14 91 14 136 0" fill="none" stroke="#0D2436" strokeWidth={1.4} />
        {BANDERINES.map((c, i) => {
          const x = 12 + i * 19
          const y = 4 + Math.sin((i / (BANDERINES.length - 1)) * Math.PI) * 9
          return (
            <path
              // oxlint-disable-next-line react/no-array-index-key -- banderines fijos
              key={i}
              d={`M${x - 6} ${y}L${x + 6} ${y + 0.4}L${x + 0.3} ${y + 12}Z`}
              fill={c}
              stroke="#0D2436"
              strokeWidth={1.2}
              strokeLinejoin="round"
            />
          )
        })}
      </svg>
      {CONFETI.map((p, i) => (
        <span
          // oxlint-disable-next-line react/no-array-index-key -- confeti fijo
          key={i}
          aria-hidden
          className="absolute -z-[5] h-1.5 w-3 rounded-[1px] opacity-80"
          style={{ left: p.x, top: p.y, backgroundColor: p.c, rotate: `${p.r}deg` }}
        />
      ))}
      <CapaAfiche id="mariposa-05" className="pointer-events-none absolute right-6 bottom-6 w-10 -rotate-12" />
      <span className="crear-icono grid place-items-center">{icono}</span>
      <span className="font-titulo text-[2rem] leading-tight">{titulo}</span>
      {texto ? (
        <span aria-hidden className="text-base">
          {texto}
        </span>
      ) : null}
    </button>
  )
}

/** «+» dibujado en una placa amarilla: gira en hover dentro de una tarjeta de crear. */
export function SignoMas({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "crear-mas grid size-16 place-items-center rounded-full border-[2.5px] border-[#0D2436] bg-[#FFC603] shadow-[3px_3px_0_#0D2436]",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-8">
        <path
          d="M12.2 4.6c-.2 5-.1 10 .1 14.8M4.8 12.1c4.8-.3 9.6-.2 14.4.1"
          fill="none"
          stroke="#E10600"
          strokeWidth={3.2}
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}
