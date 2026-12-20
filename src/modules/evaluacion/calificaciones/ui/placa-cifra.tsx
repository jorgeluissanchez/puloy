import type { ReactNode } from "react"
import { MarcoTinta } from "@/shared/components/marco-tinta"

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
    <MarcoTinta
      semilla={`cifra-${texto}`}
      altoEstimado={140}
      className="text-institucional grid h-full min-w-0 content-start gap-1"
    >
      <span aria-hidden className="text-tradicion">
        {icono}
      </span>
      <span className="font-titulo text-5xl leading-none tabular-nums">
        {valor}
        {de !== undefined ? <span className="font-sans text-lg font-semibold"> de {de}</span> : null}
      </span>
      <span className="text-base leading-snug font-semibold text-balance [overflow-wrap:anywhere]">{texto}</span>
    </MarcoTinta>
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
