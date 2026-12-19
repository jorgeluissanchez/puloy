import { TINTAS } from "@/shared/marca/afiche"
import { cn } from "@/shared/lib/utils"

export function tintaDe(texto: string) {
  let h = 7
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TINTAS[h % TINTAS.length] ?? TINTAS[0]!
}

export const iniciales = (nombre: string) =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("")

// Roseta de 14 puntas: el borde dentado de un sello de caucho.
const ROSETA = Array.from({ length: 28 }, (_, i) => {
  const a = (Math.PI * i) / 14
  const r = i % 2 ? 21 : 23.5
  return `${(24 + Math.cos(a) * r).toFixed(2)},${(24 + Math.sin(a) * r).toFixed(2)}`
}).join(" ")

/** Sello de iniciales con el color del afiche que le toca al nombre. */
export function SelloIniciales({ nombre, className }: { nombre: string; className?: string }) {
  const tinta = tintaDe(nombre)
  return (
    <svg viewBox="0 0 48 48" className={cn("size-12 shrink-0", className)} aria-hidden>
      <polygon points={ROSETA} fill={tinta.fondo} />
      {/* Tinta corrida: el mismo sello girado un pelo, solo en trazo, como un sello mal entintado. */}
      <polygon
        points={ROSETA}
        fill="none"
        stroke={tinta.fondo}
        strokeWidth={1.6}
        strokeOpacity={0.7}
        strokeDasharray="9 2 4 3"
        transform="rotate(5 24 24) translate(0.6 -0.4)"
      />
      <circle cx={24} cy={24} r={17} fill="none" stroke={tinta.texto} strokeOpacity={0.45} strokeDasharray="2 2.5" />
      <text x={24} y={29.5} textAnchor="middle" fontSize={15} fontWeight={800} fill={tinta.texto} className="font-sans">
        {iniciales(nombre)}
      </text>
    </svg>
  )
}
