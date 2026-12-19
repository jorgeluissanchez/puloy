import type { CSSProperties } from "react"
import { cn } from "@/shared/lib/utils"

/** Ilustraciones planas propias con motivos del carnaval (rombos de disfraz, flores, trompeta, maracas). */

const retraso = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` })

export function Flor({
  x,
  y,
  r,
  color,
  centro = "#F7C800",
  className,
  style,
}: {
  x: number
  y: number
  r: number
  color: string
  centro?: string
  className?: string
  style?: CSSProperties
}) {
  const petalos = [0, 72, 144, 216, 288]
  return (
    <g className={className} style={{ transformOrigin: `${x}px ${y}px`, transformBox: "view-box", ...style }}>
      {petalos.map((a) => (
        <ellipse
          key={a}
          cx={x}
          cy={y - r * 0.55}
          rx={r * 0.38}
          ry={r * 0.55}
          fill={color}
          transform={`rotate(${a} ${x} ${y})`}
        />
      ))}
      <circle cx={x} cy={y} r={r * 0.3} fill={centro} />
    </g>
  )
}

/** Trompeta de trazo; con `dibujar` se traza al aparecer. */
export function Trompeta({ dibujar = false, className }: { dibujar?: boolean; className?: string }) {
  const trazo = dibujar ? "animate-trazo [stroke-dasharray:1]" : undefined
  return (
    <g fill="none" stroke="#102335" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path pathLength={1} className={trazo} d="M40 120 H150 L205 92 V168 L150 140 H40 Z" />
      <path pathLength={1} className={trazo} style={retraso(150)} d="M70 120 V104 M95 120 V104 M120 120 V104" />
      <path pathLength={1} className={trazo} style={retraso(250)} d="M40 130 Q20 130 20 140 Q20 150 40 150 H110" />
    </g>
  )
}

/** Composición del splash: rombos de marimonda, trompeta, flores y papelillo que se arman en secuencia. */
export function EscenaCarnaval({ animada = false, className }: { animada?: boolean; className?: string }) {
  const brota = animada ? "animate-brotar" : undefined
  return (
    <svg viewBox="0 0 240 240" className={cn("h-auto w-full", className)} aria-hidden>
      <g className={brota} style={{ transformOrigin: "120px 120px", ...retraso(0) }}>
        <path d="M120 14 L226 120 L120 226 L14 120 Z" fill="#102335" />
      </g>
      {[
        { d: "M120 30 L165 75 L120 120 L75 75 Z", c: "#D10000", t: 120 },
        { d: "M165 75 L210 120 L165 165 L120 120 Z", c: "#F7C800", t: 200 },
        { d: "M120 120 L165 165 L120 210 L75 165 Z", c: "#429DE4", t: 280 },
        { d: "M75 75 L120 120 L75 165 L30 120 Z", c: "#3AA835", t: 360 },
      ].map((rombo) => (
        <path
          key={rombo.c}
          d={rombo.d}
          fill={rombo.c}
          className={brota}
          style={{ transformOrigin: "120px 120px", transformBox: "view-box", ...retraso(rombo.t) }}
        />
      ))}
      <g transform="translate(0 -8)">
        <Trompeta dibujar={animada} className="[&_path]:stroke-white" />
      </g>
      <Flor x={120} y={30} r={18} color="#FFFFFF" centro="#D10000" className={brota} style={retraso(700)} />
      <Flor x={210} y={120} r={14} color="#D10000" className={brota} style={retraso(800)} />
      <Flor x={30} y={120} r={14} color="#429DE4" className={brota} style={retraso(880)} />
      <Flor x={120} y={210} r={16} color="#F7C800" centro="#102335" className={brota} style={retraso(960)} />
    </svg>
  )
}

/** Flores que brotan alrededor de un sello de visto bueno: confirmación de envío. */
export function SelloEnviado({ className }: { className?: string }) {
  const flores = [
    { x: 22, y: 30, r: 12, c: "#D10000", t: 120 },
    { x: 98, y: 22, r: 10, c: "#F7C800", t: 200 },
    { x: 104, y: 92, r: 12, c: "#429DE4", t: 280 },
    { x: 18, y: 96, r: 9, c: "#3AA835", t: 360 },
  ]
  return (
    <svg viewBox="0 0 120 120" className={cn("size-24", className)} aria-hidden>
      {flores.map((f) => (
        <Flor key={f.c} x={f.x} y={f.y} r={f.r} color={f.c} className="animate-brotar" style={retraso(f.t)} />
      ))}
      <g className="animate-brotar" style={{ transformOrigin: "60px 60px", transformBox: "view-box" }}>
        <circle cx={60} cy={60} r={32} fill="#3AA835" />
        <path
          d="M45 61 L56 72 L77 50"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className="animate-trazo [stroke-dasharray:1]"
          style={retraso(180)}
        />
      </g>
    </svg>
  )
}

/** Maracas en vaivén suave para los estados vacíos. */
export function Maracas({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 90" className={cn("h-20 w-auto", className)} aria-hidden>
      <g className="animate-vaiven" style={{ transformOrigin: "40px 80px", transformBox: "view-box" }}>
        <rect x={37} y={44} width={6} height={38} rx={3} fill="#102335" />
        <ellipse cx={40} cy={30} rx={18} ry={22} fill="#D10000" />
        <path d="M24 30 H56" stroke="#F7C800" strokeWidth={4} />
      </g>
      <g
        className="animate-vaiven"
        style={{ transformOrigin: "80px 80px", transformBox: "view-box", animationDelay: "-2s" }}
      >
        <rect x={77} y={44} width={6} height={38} rx={3} fill="#102335" />
        <ellipse cx={80} cy={30} rx={18} ry={22} fill="#429DE4" />
        <path d="M64 30 H96" stroke="#FFFFFF" strokeWidth={4} />
      </g>
    </svg>
  )
}

/** Guarda de rombos: firma gráfica de la cabecera (sustituye a la cinta). */
export function GuardaRombos({ className }: { className?: string }) {
  const colores = ["#D10000", "#F7C800", "#429DE4", "#3AA835"]
  return (
    <svg viewBox="0 0 64 8" preserveAspectRatio="none" className={cn("block h-1.5 w-full", className)} aria-hidden>
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M${i * 4} 4 L${i * 4 + 2} 0 L${i * 4 + 4} 4 L${i * 4 + 2} 8 Z`} fill={colores[i % 4]} />
      ))}
    </svg>
  )
}

/** Cayena (flor del Caribe) de cinco pétalos con estambre. */
function Cayena({ x, y, r, rot = 0, color }: { x: number; y: number; r: number; rot?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 20})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d="M0 0 C-10 -6 -12 -20 0 -24 C12 -20 10 -6 0 0 Z" fill={color} transform={`rotate(${a})`} />
      ))}
      <circle r={4} fill="#102335" opacity={0.25} />
      <path d="M0 0 L9 -15" stroke="#F7C800" strokeWidth={1.6} strokeLinecap="round" />
      <circle cx={9} cy={-15} r={2.2} fill="#F7C800" />
    </g>
  )
}

function Hoja({
  x,
  y,
  largo,
  rot,
  color = "#1F6B3A",
}: {
  x: number
  y: number
  largo: number
  rot: number
  color?: string
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path
        d={`M0 0 C${largo * 0.3} ${-largo * 0.2} ${largo * 0.7} ${-largo * 0.2} ${largo} 0 C${largo * 0.7} ${largo * 0.2} ${largo * 0.3} ${largo * 0.2} 0 0 Z`}
        fill={color}
      />
      <path d={`M0 0 L${largo * 0.9} 0`} stroke="#FFFDF7" strokeOpacity={0.35} strokeWidth={0.8} />
    </g>
  )
}

/** Ramo de esquina: hojas, cayenas y papelillo. `lado` lo refleja; entra deslizándose con `animada`. */
export function RamoEsquina({
  lado = "izquierda",
  animada = false,
  className,
}: {
  lado?: "izquierda" | "derecha"
  animada?: boolean
  className?: string
}) {
  const espejo = lado === "derecha" ? "scale(-1 1) translate(-200 0)" : undefined
  return (
    <svg viewBox="0 0 200 200" className={cn("pointer-events-none", animada && "animate-ramo", className)} aria-hidden>
      <g transform={espejo}>
        <Hoja x={0} y={40} largo={110} rot={10} />
        <Hoja x={0} y={70} largo={90} rot={-12} color="#2E8B47" />
        <Hoja x={10} y={0} largo={100} rot={55} color="#2E8B47" />
        <Hoja x={40} y={0} largo={80} rot={80} />
        <Cayena x={78} y={52} r={24} rot={12} color="#D10000" />
        <Cayena x={34} y={104} r={16} rot={-20} color="#F7C800" />
        <Cayena x={118} y={20} r={13} rot={40} color="#429DE4" />
        <circle cx={140} cy={70} r={3} fill="#D10000" />
        <circle cx={150} cy={52} r={2.5} fill="#F7C800" />
        <path d="M100 100 l5 -9 l5 9 l-5 9 Z" fill="#3AA835" />
        <path d="M62 140 l4 -7 l4 7 l-4 7 Z" fill="#D10000" />
      </g>
    </svg>
  )
}

/** Emblema de la cabecera: rombo de marimonda con una cayena; gira un poco al pasar el cursor. */
export function Emblema({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("size-9 transition-transform duration-500 group-hover:rotate-45", className)}
      aria-hidden
    >
      <path d="M20 1 L39 20 L20 39 L1 20 Z" fill="#F7C800" />
      <path d="M20 6 L34 20 L20 34 L6 20 Z" fill="#D10000" />
      <Flor x={20} y={20} r={9} color="#FFFFFF" centro="#429DE4" />
    </svg>
  )
}
