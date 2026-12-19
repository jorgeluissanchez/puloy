import type { CSSProperties } from "react"
import { cn } from "@/shared/lib/utils"

const NOCHE = "#0D2436"
const TINTA = { stroke: NOCHE, strokeWidth: 3.2, strokeLinejoin: "round", strokeLinecap: "round" } as const

/**
 * Marimonda de tinta: cara roja, orejas cian con rayones, ojos que miran y parpadean, nariz verde que
 * se balancea como péndulo y la cabeza que rebota al ritmo. SVG inline animado solo con transform y opacity.
 * `mini` dibuja solo la cabeza con la nariz para los botones.
 */
export function Marimonda({
  className,
  mini = false,
  style,
}: {
  className?: string
  mini?: boolean
  style?: CSSProperties
}) {
  return (
    <svg
      viewBox="0 0 120 130"
      aria-hidden
      style={style}
      className={cn("marimonda overflow-visible", mini && "marimonda-mini", className)}
    >
      {mini ? null : (
        <g className="marimonda-notas">
          <path d="M14 30c0-5 .2-10 .4-15l8-2.2-.2 12" fill="none" {...TINTA} strokeWidth={2.2} />
          <ellipse cx="11.5" cy="30.5" rx="3.6" ry="2.8" fill="#FFC603" stroke={NOCHE} strokeWidth={2} />
          <ellipse cx="19.4" cy="25.4" rx="3.4" ry="2.6" fill="#E10600" stroke={NOCHE} strokeWidth={2} />
          <rect x="98" y="18" width="7" height="3.6" rx="1" fill="#01A934" transform="rotate(30 101 20)" />
          <rect x="104" y="36" width="6" height="3.4" rx="1" fill="#01B1EE" transform="rotate(-25 107 38)" />
        </g>
      )}
      <g className="marimonda-cabeza">
        {mini ? null : (
          <>
            <g className="marimonda-oreja-izq">
              <path d="M30 42c-9-8-24-6-25 5-1 7 5 11 11 10-7 3-8 12-1 15 8 4 16-2 18-10" fill="#01B1EE" {...TINTA} />
              <path
                d="M11 47l7-3M9 55l9-2M13 65l7-4"
                fill="none"
                stroke={NOCHE}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            </g>
            <g className="marimonda-oreja-der">
              <path d="M90 42c9-8 24-6 25 5 1 7-5 11-11 10 7 3 8 12 1 15-8 4-16-2-18-10" fill="#01B1EE" {...TINTA} />
              <path
                d="M109 47l-7-3M111 55l-9-2M107 65l-7-4"
                fill="none"
                stroke={NOCHE}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            </g>
          </>
        )}
        <path
          d="M26.5 24c22-4 45-4.4 67 .4 3 25 2.2 52-3.4 80-19.6 5-40.2 5.2-60.4.6C24.2 77 23.6 50 26.5 24Z"
          fill="#E10600"
          {...TINTA}
        />
        <g className="marimonda-ojos">
          <path
            d="M33 40c4.6-5.6 14.4-6 19.4.2 3.8 6-1 14-9.6 14.2-8.6.2-13.6-8.4-9.8-14.4Z"
            fill="#FFFFFF"
            {...TINTA}
            strokeWidth={2.6}
          />
          <path
            d="M67.6 40.2c5-6.2 14.8-5.6 19.2.4 3.4 6.2-1.6 14-10 13.8-8.6-.2-13-8.4-9.2-14.2Z"
            fill="#FFFFFF"
            {...TINTA}
            strokeWidth={2.6}
          />
          <g className="marimonda-pupilas">
            <circle cx="43" cy="46.5" r="4.2" fill={NOCHE} />
            <circle cx="77" cy="46.5" r="4.2" fill={NOCHE} />
            <circle cx="44.4" cy="45" r="1.3" fill="#FFFFFF" />
            <circle cx="78.4" cy="45" r="1.3" fill="#FFFFFF" />
          </g>
          <g className="marimonda-parpados">
            <path d="M31.5 37h23v20h-23Z" fill="#E10600" />
            <path d="M65.5 37h23v20h-23Z" fill="#E10600" />
            <path
              d="M33 47.5c6 2 13 2 19.6 0M67.4 47.5c6 2 13 2 19.6 0"
              fill="none"
              stroke={NOCHE}
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          </g>
        </g>
        <path d="M38 88c7 10 37 10.4 44-.6-9-3.2-35-3-44 .6Z" fill="#FFC603" {...TINTA} strokeWidth={2.6} />
        <g className="marimonda-nariz">
          <path
            d="M56.4 38c2.4-1.6 5.6-1.6 7.6.2 1 21 .6 54-1.6 82-1.2 3-3.8 3-5-.2-2-27-2.4-60-1-82Z"
            fill="#01A934"
            {...TINTA}
          />
          <path d="M58.8 52l2.6.2M58.6 70l2.8.2M58.6 88l2.6.2" stroke={NOCHE} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      </g>
    </svg>
  )
}

/** Indicador de carga con la marimonda y su texto. */
export function CargandoMarimonda({
  tamano = 144,
  texto = "Cargando…",
  className,
}: {
  tamano?: number
  texto?: string
  className?: string
}) {
  return (
    <output aria-live="polite" className={cn("grid justify-items-center gap-3", className)}>
      <Marimonda className="h-auto" mini={tamano < 48} style={{ width: tamano }} />
      <p className="font-titulo text-institucional text-2xl">{texto}</p>
    </output>
  )
}
