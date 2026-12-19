/** Cuentas de jurados: una por jurado del evento, encendidas las que calificaron. */
export function CollarJurados({ calificaron, total }: { calificaron: number; total?: number }) {
  if (total === undefined) return <span className="text-sm tabular-nums">{calificaron} jurados</span>
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <svg viewBox={`0 0 ${Math.max(total, 1) * 14} 14`} className="h-3.5 w-auto" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <circle
            // oxlint-disable-next-line react/no-array-index-key -- cuentas fijas
            key={i}
            cx={7 + i * 14}
            cy={7}
            r={5.5}
            fill={i < calificaron ? "#01A934" : "#FFFFFF"}
            stroke="#0D2436"
            strokeWidth={1.5}
          />
        ))}
      </svg>
      <span className="tabular-nums">
        {calificaron} de {total}
      </span>
    </span>
  )
}
