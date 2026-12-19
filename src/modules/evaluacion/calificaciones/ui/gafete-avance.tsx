import type { CSSProperties } from "react"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { SelloIniciales, tintaDe } from "@/shared/components/sello-iniciales"
import { porcentaje } from "../../shared/model/avance"
import type { AvanceJurado } from "../model/avance-jurados"

const ROSETA = Array.from({ length: 28 }, (_, i) => {
  const a = (Math.PI * i) / 14
  const r = i % 2 ? 43 : 49
  return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`
}).join("")
const ANCHO = 300

/** Gafete de avance: sello de iniciales, collar de cuentas con el color del jurado y su % en un sello. */
export function GafeteAvance({ jurado, onVerPendientes }: { jurado: AvanceJurado; onVerPendientes: () => void }) {
  const tinta = tintaDe(jurado.nombre)
  const { enviadas, total } = jurado.avance
  const termino = jurado.pendientes.length === 0
  const r = Math.min(7, (ANCHO - 16) / Math.max(total, 1) / 2 - 0.5)
  return (
    <article
      aria-label={jurado.nombre}
      className="bg-card relative grid h-full content-start gap-3 rounded-2xl border-2 border-[#102335]/10 px-4 pt-6 pb-4"
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-2 rounded-t-2xl"
        style={{ backgroundColor: tinta.fondo }}
      />
      <div className="flex items-center gap-3">
        <SelloIniciales nombre={jurado.nombre} className="size-14 -rotate-6" />
        <div className="grid min-w-0 flex-1">
          <h3 className="font-titulo text-institucional">{jurado.nombre}</h3>
          <p className="text-base tabular-nums">
            {enviadas} de {total} calificadas
          </p>
        </div>
        <span className="relative isolate grid size-16 shrink-0 place-items-center">
          <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 -z-10 size-full rotate-6">
            <polygon points={ROSETA} fill={termino ? "#01A934" : "#FFC603"} stroke="#102335" strokeWidth={2.5} />
          </svg>
          <span className="text-institucional text-center text-sm leading-none font-black tabular-nums">
            {termino ? "¡Terminó!" : `${porcentaje(jurado.avance)} %`}
          </span>
          {termino ? <CapaAfiche id="mariposa-05" className="absolute -top-4 -right-3 w-8 rotate-12" /> : null}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${ANCHO} 36`}
        className="h-auto w-full"
        role="img"
        aria-label={`Avance de ${jurado.nombre}: ${enviadas} de ${total}`}
      >
        <path
          className="hilo-dibujar"
          pathLength={400}
          d={`M2 16 C60 4 90 28 150 16 S240 4 298 16`}
          fill="none"
          stroke="#102335"
          strokeOpacity={0.9}
          strokeWidth={1.4}
        />
        {Array.from({ length: total }, (_, i) => {
          const t = total === 1 ? 0.5 : i / (total - 1)
          return (
            <circle
              // oxlint-disable-next-line react/no-array-index-key -- cuentas fijas
              key={i}
              className="cuenta-cae"
              style={{ animationDelay: `${250 + i * 40}ms` } as CSSProperties}
              cx={8 + t * (ANCHO - 16)}
              cy={16 - Math.sin(t * Math.PI * 2) * 5}
              r={r}
              fill={i < enviadas ? tinta.fondo : "#FFFFFF"}
              stroke="#102335"

              strokeWidth={1.3}
            />
          )
        })}
      </svg>
      {termino ? (
        <p className="text-base">Calificó todas las agrupaciones.</p>
      ) : (
        <button
          type="button"
          onClick={onVerPendientes}
          className="text-institucional relative min-h-12 w-fit text-left text-sm font-semibold"
        >
          Ver pendientes ({jurado.pendientes.length})
          <svg
            viewBox="0 0 100 8"
            preserveAspectRatio="none"
            aria-hidden
            className="absolute inset-x-0 bottom-2 h-2 w-full"
          >
            <path
              d="M1 5 C20 2 40 7 60 4 S88 3 99 5"
              fill="none"
              stroke="#D10000"
              strokeWidth={2}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </button>
      )}
    </article>
  )
}
