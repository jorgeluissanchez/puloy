import type { CSSProperties } from "react"
import { prng } from "@/shared/lib/trazos-placa"

const COLORES = ["#FE0405", "#FFC603", "#01B1EE", "#01A934"] as const
const N = 11
const ANCHO = 320

/** Con algo de avance siempre se ve al menos un banderín lleno. */
export const banderinesLlenos = (porcentaje: number) =>
  porcentaje <= 0 ? 0 : Math.min(N, Math.max(1, Math.round((porcentaje / 100) * N)))

// Catenaria poco profunda (aprox. con una cuadrática): de lado a lado, colgando arriba.
const punto = (t: number) => ({
  x: (1 - t) ** 2 * 6 + 2 * (1 - t) * t * (ANCHO / 2) + t ** 2 * (ANCHO - 6),
  y: (1 - t) ** 2 * 10 + 2 * (1 - t) * t * 40 + t ** 2 * 10,
})

/** Guirnalda de banderines: se colorean con los colores del afiche según el avance de la noche. */
export function MedidorGuirnalda({ porcentaje }: { porcentaje: number }) {
  const llenos = banderinesLlenos(porcentaje)
  const r = prng("guirnalda")
  return (
    <figure className="grid w-full justify-items-center gap-2">
      <svg
        viewBox={`0 0 ${ANCHO} 72`}
        className="guirnalda-balanceo w-full max-w-md"
        role="img"
        aria-label={`Avance de la noche: ${porcentaje} %`}
      >
        <path
          d={`M6 10 Q${ANCHO / 2} 40 ${ANCHO - 6} 10`}
          fill="none"
          stroke="#0D2436"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        {Array.from({ length: N }, (_, i) => {
          const t = (i + 0.5) / N
          const { x, y } = punto(t)
          const pendiente = (40 - 10) * 2 * (1 - 2 * t) * 0.5
          const giro = (Math.atan2(pendiente, ANCHO / 2) * 180) / Math.PI
          const a = 11 + r() * 2
          const largo = 24 + r() * 6
          const punta = (r() - 0.5) * 4
          const lleno = i < llenos
          const color = COLORES[i % COLORES.length]
          return (
            <path
              // oxlint-disable-next-line react/no-array-index-key -- banderines fijos
              key={i}
              className={lleno ? "banderin-colorea" : undefined}
              style={lleno ? ({ "--color": color, animationDelay: `${300 + i * 160}ms` } as CSSProperties) : undefined}
              d={`M${(x - a).toFixed(1)} ${(y - 0.6).toFixed(1)} Q${x.toFixed(1)} ${(y + 1.4).toFixed(1)} ${(x + a).toFixed(1)} ${(y + 0.4).toFixed(1)} L${(x + punta + 0.6).toFixed(1)} ${(y + largo).toFixed(1)} Z`}
              transform={`rotate(${giro.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
              fill={lleno ? color : "#FFFFFF"}
              stroke="#0D2436"
              strokeWidth={2}
              strokeLinejoin="round"
            />
          )
        })}
      </svg>
      <figcaption className="grid justify-items-center">
        <span className="font-titulo text-institucional text-5xl leading-none tabular-nums md:text-6xl">
          {porcentaje} %
        </span>
        <span className="text-muted-foreground text-sm">avance de la noche</span>
      </figcaption>
    </figure>
  )
}
