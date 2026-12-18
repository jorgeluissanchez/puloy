import type { ReactNode } from "react"

interface Props {
  titulo: string
  texto?: ReactNode
  accion?: ReactNode
}

/** Estado vacío con la tarima a oscuras esperando a la orquesta. */
export function EstadoVacio({ titulo, texto, accion }: Props) {
  return (
    <section className="animate-entrada grid justify-items-center gap-3 rounded-3xl border border-dashed px-6 py-10 text-center">
      <IlustracionTarima />
      <h2 className="text-h2">{titulo}</h2>
      {texto ? <p className="text-muted-foreground max-w-prose">{texto}</p> : null}
      {accion}
    </section>
  )
}

function IlustracionTarima() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto" aria-hidden>
      <defs>
        <linearGradient id="haz-vacio" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7C800" stopOpacity=".75" />
          <stop offset="1" stopColor="#F7C800" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M100 4 L60 96 H140 Z" fill="url(#haz-vacio)" />
      <rect x="20" y="96" width="160" height="10" rx="3" fill="#102335" />
      <rect x="30" y="106" width="140" height="8" rx="2" fill="#102335" opacity=".6" />
      <path d="M8 6 Q30 60 22 110 L4 110 V6 Z" fill="#D10000" />
      <path d="M192 6 Q170 60 178 110 L196 110 V6 Z" fill="#D10000" />
      <g transform="translate(92 70)">
        <path d="M0 0 h14 l6 -6 v18 l-6 -6 h-14 z" fill="#102335" />
        <circle cx="3" cy="-3" r="2" fill="#102335" />
      </g>
      <rect x="44" y="24" width="4" height="7" rx="1" fill="#429DE4" transform="rotate(25 46 27)" />
      <rect x="150" y="34" width="4" height="7" rx="1" fill="#3AA835" transform="rotate(-30 152 37)" />
      <rect x="70" y="14" width="4" height="7" rx="1" fill="#D10000" transform="rotate(50 72 17)" />
      <rect x="130" y="16" width="4" height="7" rx="1" fill="#F7C800" transform="rotate(-15 132 19)" />
    </svg>
  )
}
