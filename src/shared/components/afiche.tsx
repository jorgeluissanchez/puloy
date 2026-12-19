import { useId } from "react"
import { cn } from "@/shared/lib/utils"
import { Flor } from "./ilustraciones"

/** Título arqueado con textPath, como el rótulo de una caseta; textLength garantiza que quepa completo. */
export function TituloArqueado({ texto, className }: { texto: string; className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 440 130" overflow="visible" className={cn("w-full overflow-visible", className)} aria-hidden>
      <path id={id} d="M30 118 Q220 18 410 118" fill="none" />
      <text
        className="font-titulo"
        fontSize={48}
        fill="currentColor"
        textAnchor="middle"
        textLength={370}
        lengthAdjust="spacingAndGlyphs"
      >
        <textPath href={`#${id}`} startOffset="50%">
          {texto}
        </textPath>
      </text>
    </svg>
  )
}

const PALETA = ["#D10000", "#F7C800", "#429DE4", "#3AA835", "#102335"] as const

function semilla(texto: string) {
  let h = 7
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

/** Afiche generativo: rejilla de rombos y flores cuyo orden de color sale del id del evento. */
export function AficheEvento({ clave, className }: { clave: string; className?: string }) {
  const h = semilla(clave)
  const celdas = Array.from({ length: 12 }, (_, i) => PALETA[((h >> i) + i) % 5] ?? "#102335")
  return (
    <svg viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" className={cn("block", className)} aria-hidden>
      <rect width={240} height={120} fill="#FBF3DF" />
      {celdas.map((color, i) => {
        const x = (i % 6) * 40 + 20
        const y = Math.floor(i / 6) * 60 + 30
        return (
          <g key={i}>
            <path d={`M${x} ${y - 28} L${x + 20} ${y} L${x} ${y + 28} L${x - 20} ${y} Z`} fill={color} />
            {(h >> i) % 3 === 0 ? <Flor x={x} y={y} r={9} color="#FFFFFF" centro="#F7C800" /> : null}
          </g>
        )
      })}
    </svg>
  )
}

/** Avatar ilustrado: iniciales dentro de un rombo con el color que le toca al nombre. */
export function AvatarRombo({ nombre, className }: { nombre: string; className?: string }) {
  const color = PALETA[semilla(nombre) % 4] ?? "#102335"
  const iniciales = nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
  const claro = color === "#F7C800"
  return (
    <svg viewBox="0 0 48 48" className={cn("size-11 shrink-0", className)} aria-hidden>
      <path d="M24 2 L46 24 L24 46 L2 24 Z" fill={color} />
      <text
        x={24}
        y={29}
        textAnchor="middle"
        fontSize={14}
        fontWeight={700}
        fill={claro ? "#102335" : "#FFFFFF"}
        className="font-sans"
      >
        {iniciales}
      </text>
    </svg>
  )
}
