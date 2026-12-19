import type { Route } from "next"
import type { CSSProperties } from "react"
import Link from "next/link"
import { IconoCategoria, tintaCategoria, tramaCategoria } from "@/shared/components/icono-categoria"
import { TooltipTinta } from "@/shared/components/tooltip-tinta"
import { generarPlaca, generarTrama } from "@/shared/lib/trazos-placa"
import { cn } from "@/shared/lib/utils"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu"
import { BotonMenuPuntos } from "@/shared/components/boton-menu-puntos"
import { DetallePlaca } from "./detalle-placa"
import { puedeBorrarAgrupacion, type AgrupacionAdmin } from "../model/agrupacion"

interface Props {
  agrupacion: AgrupacionAdmin
  hora: string
  totalJurados?: number
  atenuada: boolean
  href: Route
  onEditar: (a: AgrupacionAdmin) => void
  onBorrar: (a: AgrupacionAdmin) => void
}

/** Barra del Gantt (escritorio) o placa de la línea de tiempo vertical (móvil) de una agrupación. */
export function PlacaAgrupacion({ agrupacion: a, hora, totalJurados, atenuada, href, onEditar, onBorrar }: Props) {
  const borrable = puedeBorrarAgrupacion(a)
  const tinta = a.descalificada ? { fondo: "#FFFFFF", texto: "#0D2436" } : tintaCategoria(a.categoria.nombre)
  const total = totalJurados ?? 0
  const placa = generarPlaca(a.id)
  const trama = tramaCategoria(a.categoria.nombre)
  const dibujoTrama = generarTrama(a.id, a.descalificada ? "diagonales" : trama.estilo, 5, 22)
  return (
    <div
      className={cn(
        "group/placa relative isolate grid h-full min-h-28 content-start gap-1.5 pt-(--pt) pr-[max(4rem,var(--pd))] pb-(--pb) pl-(--pi) transition-opacity md:min-h-48 md:rotate-(--giro) md:pt-[max(3.5rem,var(--pt))] md:pr-(--pd) md:pb-(--pb-md)",
        atenuada && "opacity-40 saturate-50",
      )}
      style={
        {
          color: tinta.texto,
          "--giro": `${placa.inclinacion}deg`,
          // Área segura: lo que entra la onda en cada lado + grosor de la tinta + 12 px. Los % horizontales son del ancho.
          "--pi": `calc(${placa.seguro.izquierda}% + ${placa.grosor}px + 12px)`,
          "--pd": `calc(${placa.seguro.derecha}% + ${placa.grosor}px + 12px)`,
          "--pt": `calc(${placa.seguro.arriba * 3}px + ${placa.grosor}px + 12px)`,
          "--pb": `calc(${placa.seguro.abajo * 3}px + ${placa.grosor}px + 12px)`,
          "--pb-md": `calc(${placa.seguro.abajo * 3}px + ${placa.grosor}px + 12px)`,
          "--ma": `calc(${placa.seguro.arriba}% + ${placa.grosor}px + 2px)`,
          "--md": `calc(${placa.seguro.derecha}% + ${placa.grosor}px + 2px)`,
        } as CSSProperties
      }
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 -z-10 size-full">
        <path d={placa.silueta} fill={tinta.fondo} />
        {/* Trama de rotulador en la banda superior, lejos del texto; tachada en rojo si está descalificada. */}
        <clipPath id={`trama-${a.id}`}>
          <rect x="0" y="0" width="62" height="100" />
        </clipPath>
        <path
          clipPath={`url(#trama-${a.id})`}
          d={dibujoTrama}
          className="hidden md:inline"
          fill="none"
          stroke={a.descalificada ? "#FE0405" : trama.color}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={placa.silueta}
          fill="none"
          stroke="#0D2436"
          strokeWidth={placa.grosor}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="flex items-center gap-3">
        <span className="font-titulo text-3xl leading-none tabular-nums">{a.orden}</span>
        <span className="rounded-full bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#0D2436] ring-2 ring-[#0D2436] md:hidden">
          {hora}
        </span>
      </span>
      <TooltipTinta contenido={<DetallePlaca agrupacion={a} hora={hora} total={total} />}>
        <Link
          lang="es"
          href={href}
          className={cn(
            "text-base leading-snug font-bold [overflow-wrap:normal] [text-wrap:balance] after:absolute after:inset-0 after:rounded-xl",
            a.descalificada && "line-through",
          )}
        >
          {a.nombre}
        </Link>
      </TooltipTinta>
      <span className="inline-flex items-center gap-1 text-xs">
        <span className="inline-grid">
          <IconoCategoria nombre={a.categoria.nombre} className="size-4" />
        </span>
        <span className="md:sr-only">{a.categoria.nombre}</span>
      </span>
      {a.descalificada ? (
        <span className="w-fit max-w-full -rotate-6 rounded border-2 border-[#E10600] bg-white px-1 text-[0.6rem] leading-tight font-black text-[#E10600] uppercase">
          Descalificada
        </span>
      ) : total > 0 ? (
        <span className="flex items-center gap-1">
          <span className="sr-only">{`${a.calificaciones} de ${total} jurados calificaron`}</span>
          <svg viewBox={`0 0 ${total * 10} 10`} className="h-2.5 w-auto" aria-hidden>
            {Array.from({ length: total }, (_, i) => (
              // oxlint-disable-next-line react/no-array-index-key -- cuentas fijas
              <circle
                key={i}
                cx={5 + i * 10}
                cy={5}
                r={3.8}
                fill={i < a.calificaciones ? "#0D2436" : "#FFFFFF"}
                stroke="#0D2436"
                strokeWidth={1}
              />
            ))}
          </svg>
          <span className="text-xs tabular-nums" aria-hidden>
            {a.calificaciones}/{total}
          </span>
        </span>
      ) : null}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <BotonMenuPuntos
              className="absolute top-(--ma) right-(--md) z-10 text-current"
              aria-label={`Acciones de ${a.nombre}`}
            />
          }
        />
        <DropdownMenuContent align="end" className="min-w-52">
          <DropdownMenuItem className="min-h-12" onClick={() => onEditar(a)}>
            Editar
          </DropdownMenuItem>
          <DropdownMenuItem className="min-h-12" variant="destructive" disabled={!borrable} onClick={() => onBorrar(a)}>
            <span className="grid">
              Borrar
              {borrable ? null : <span className="text-muted-foreground text-xs">Tiene calificaciones</span>}
            </span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
