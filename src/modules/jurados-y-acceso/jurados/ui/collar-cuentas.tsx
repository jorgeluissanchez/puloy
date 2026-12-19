import type { Collar } from "../model/collar-jurado"

const ANCHO = 300

/** Hilo con una cuenta por agrupación en orden de salida; las calificadas se encienden en verde. */
export function CollarCuentas({ collar, nombre }: { collar: Collar; nombre: string }) {
  const n = collar.cuentas.length
  const r = Math.min(10, (ANCHO - 16) / Math.max(n, 1) / 2 - 1)
  const punto = (t: number) => {
    const x = 8 + r + (ANCHO - 16 - 2 * r) * t
    // Catenaria aproximada: el hilo cuelga un poco en el centro.
    const y = 12 + 16 * 4 * t * (1 - t)
    return { x, y }
  }
  return (
    <figure className="grid gap-1">
      <svg
        viewBox={`0 0 ${ANCHO} 44`}
        className="h-auto w-full"
        role="img"
        aria-label={`Avance de ${nombre}: ${collar.enviadas} de ${collar.total} agrupaciones calificadas`}
      >
        <path
          d={`M2 8 Q${ANCHO / 2} ${12 + 32} ${ANCHO - 2} 8`}
          fill="none"
          stroke="#102335"
          strokeOpacity={0.8}
          strokeWidth={1.2}
        />
        {collar.cuentas.map((c, i) => {
          const { x, y } = punto(n === 1 ? 0.5 : i / (n - 1))
          return (
            <g key={c.orden}>
              <circle
                cx={x}
                cy={y}
                r={r}
                fill={c.calificada ? "#01A934" : "#FFFFFF"}
                stroke="#0D2436"
                strokeWidth={1.5}
              />
              {r >= 7 ? (
                <text
                  x={x}
                  y={y + r * 0.36}
                  textAnchor="middle"
                  fontSize={r}
                  fontWeight={700}
                  fill="#102335"
                  className="font-mono tabular-nums"
                >
                  {c.orden}
                </text>
              ) : null}
            </g>
          )
        })}
      </svg>
      <figcaption className="text-muted-foreground text-sm">
        <span className="text-institucional font-bold tabular-nums">
          {collar.enviadas} de {collar.total}
        </span>{" "}
        agrupaciones calificadas
      </figcaption>
    </figure>
  )
}
