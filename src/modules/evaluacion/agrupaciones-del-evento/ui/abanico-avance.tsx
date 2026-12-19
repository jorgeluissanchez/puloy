import type { Avance } from "../../shared/model/avance"
import type { EstadoAgrupacion } from "../../shared/model/estado"

const cuenta: Record<EstadoAgrupacion, { fondo: string; borde: string; texto: string }> = {
  enviada: { fondo: "#429DE4", borde: "#429DE4", texto: "#102335" },
  pendiente: { fondo: "#FFFFFF", borde: "#F7C800", texto: "#102335" },
  anulada: { fondo: "#F2F1EC", borde: "#CFD5DC", texto: "#4A5866" },
  descalificada: { fondo: "#6B2A5E", borde: "#6B2A5E", texto: "#FFFFFF" },
}

/** Collar de la noche: cada agrupación es una cuenta en un hilo, en orden de salida; las enviadas se encienden. */
export function AbanicoAvance({
  agrupaciones,
  avance,
}: {
  agrupaciones: ReadonlyArray<{ id: string; orden: number; estado: EstadoAgrupacion }>
  avance: Avance
}) {
  const n = agrupaciones.length
  const cx = 160
  const cy = 150
  const radio = 130
  return (
    <figure className="grid">
      <svg viewBox="0 0 320 168" className="w-full" aria-hidden>
        <path
          d={`M${cx - radio} ${cy} A${radio} ${radio} 0 0 1 ${cx + radio} ${cy}`}
          fill="none"
          stroke="#102335"
          strokeOpacity={0.2}
          strokeWidth={1.5}
        />
        {agrupaciones.map((a, i) => {
          const angulo = Math.PI - (Math.PI * (i + 0.5)) / Math.max(n, 1)
          const x = cx + Math.cos(angulo) * radio
          const y = cy - Math.sin(angulo) * radio
          const c = cuenta[a.estado]
          return (
            <g
              key={a.id}
              className={a.estado === "enviada" ? "animate-brotar" : undefined}
              style={{ transformOrigin: `${x}px ${y}px`, transformBox: "view-box", animationDelay: `${i * 35}ms` }}
            >
              <circle cx={x} cy={y} r={9.5} fill={c.fondo} stroke={c.borde} strokeWidth={2} />
              <text
                x={x}
                y={y + 3}
                textAnchor="middle"
                fontSize={8.5}
                fontWeight={700}
                fill={c.texto}
                className="font-mono tabular-nums"
              >
                {a.orden}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption className="-mt-16 grid justify-items-center text-center">
        <span className="text-institucional text-[2.75rem] leading-none font-bold tabular-nums">
          {avance.enviadas}
          <span className="text-muted-foreground text-2xl font-semibold"> de {avance.total}</span>
        </span>
        <span className="text-muted-foreground text-sm font-medium">agrupaciones calificadas</span>
      </figcaption>
    </figure>
  )
}
