import type { ReactNode } from "react"

const PLACA = "M5 10 Q30 3 55 6 T96 8 Q99 50 95 90 Q60 97 30 94 T4 92 Q1 50 5 10 Z"

/** Cifra en display dentro de una placa dibujada, con su micro-ícono. */
export function PlacaCifra({
  icono,
  valor,
  de,
  texto,
}: {
  icono: ReactNode
  valor: number
  de?: number
  texto: string
}) {
  return (
    <div className="text-institucional relative isolate grid content-start gap-1 p-4">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 -z-10 size-full">
        <path d={PLACA} fill="#FFFFFF" stroke="#0D2436" strokeWidth={1.8} vectorEffect="non-scaling-stroke" />
      </svg>
      <span aria-hidden className="text-tradicion">
        {icono}
      </span>
      <span className="font-titulo text-4xl leading-none tabular-nums">
        {valor}
        {de !== undefined ? (
          <span className="text-muted-foreground font-sans text-lg font-semibold"> de {de}</span>
        ) : null}
      </span>
      <span className="text-muted-foreground text-sm">{texto}</span>
    </div>
  )
}

export function IconoCollar() {
  return (
    <svg viewBox="0 0 32 16" className="h-5 w-auto" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M1 3 Q16 18 31 3" strokeOpacity={0.6} />
      {[
        [5, 6],
        [10.5, 9],
        [16, 10.5],
        [21.5, 9],
        [27, 6],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={2.4} fill="currentColor" />
      ))}
    </svg>
  )
}

export function IconoSellos() {
  return (
    <svg
      viewBox="0 0 32 20"
      className="h-5 w-auto"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
    >
      <circle cx={10} cy={10} r={7.5} strokeDasharray="3 1.6" />
      <circle cx={21} cy={10} r={7.5} strokeDasharray="3 1.6" />
      <path d="M7 10.4l2.2 2.1 4-4.6M18 10.4l2.2 2.1 4-4.6" />
    </svg>
  )
}
