"use client"

import type { Route } from "next"
import Link from "next/link"
import type { ComponentProps, ReactNode } from "react"
import { Maracas } from "@/shared/components/ilustraciones"
import { cn } from "@/shared/lib/utils"

interface Props extends ComponentProps<"button"> {
  cargando?: boolean
  textoCargando?: string
  /** Letras más pequeñas para barras fijas y diálogos, donde comparte la fila con otra pieza. */
  compacto?: boolean
}

// Placa roja de la fecha del afiche (archivo 1), redibujada como fondo del botón.
const PLACA =
  "M627.758 405.698C647.34 403.05 663.555 404.01 669.803 409.305C677.97 416.273 680.378 441.758 654.308 441.758C651.548 441.758 639.293 442.838 617.79 440.558C582.593 436.83 534.78 438.998 513.885 441.758C490.935 444.765 480.488 442.718 474 438.03C461.145 428.895 470.273 412.065 474 409.185C480.488 404.01 495.623 403.05 514.845 405.698C547.755 410.025 601.575 409.185 627.758 405.698Z"
const TAMANOS = ["text-[1.6rem]", "text-[1.4rem]", "text-[1.5rem]", "text-[1.35rem]"]
// ≥ 1.2 rem en negrita: texto grande para AA sobre el rojo del afiche.
const TAMANOS_COMPACTOS = ["text-[1.35rem]", "text-[1.2rem]", "text-[1.28rem]", "text-[1.2rem]"]

function rotular(contenido: ReactNode, tamanos: readonly string[]) {
  if (typeof contenido !== "string") return contenido
  return [...contenido].map((letra, i) =>
    letra === " " ? (
      // oxlint-disable-next-line react/no-array-index-key -- las letras no se reordenan
      <span key={i} className="inline-block w-[0.32em] whitespace-pre">
        {" "}
      </span>
    ) : (
      <span
        // oxlint-disable-next-line react/no-array-index-key -- las letras no se reordenan
        key={i}
        className={cn("inline-block", tamanos[i % tamanos.length], i % 2 ? "translate-y-px" : "-translate-y-px")}
      >
        {letra}
      </span>
    ),
  )
}

function clasesSello(compacto: boolean) {
  return cn(
    "group/sello relative isolate inline-flex w-full items-center justify-center gap-3 py-3 sm:w-auto",
    compacto ? "min-h-13 px-6" : "min-h-15 px-12 sm:min-w-64",
    "font-sans leading-none font-black tracking-wider text-white uppercase transition-transform duration-200 ease-out",
    "hover:scale-[1.03] hover:-rotate-[1.5deg] active:scale-[0.97] active:rotate-0",
    "focus-visible:outline-institucional focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-dashed",
    "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100 disabled:hover:rotate-0",
  )
}

function Placa() {
  return (
    <svg viewBox="460 402 222 44" preserveAspectRatio="none" aria-hidden className="absolute inset-0 -z-10 size-full">
      <path d={PLACA} fill="#FF0000" />
    </svg>
  )
}

/** Botón principal con la voz del lema del afiche: placa roja ondulada y letras rotuladas en blanco. */
export function BotonSello({
  cargando = false,
  textoCargando = "Un momento…",
  compacto = false,
  className,
  children,
  disabled,
  ...props
}: Props) {
  return (
    <button
      {...props}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      aria-label={props["aria-label"] ?? (typeof children === "string" && !cargando ? children : undefined)}
      className={cn(clasesSello(compacto), className)}
    >
      <Placa />
      {cargando ? (
        <span className={cn("inline-flex items-center gap-2", compacto ? "text-base" : "text-xl")}>
          <Maracas className={cn("animate-pulse", compacto ? "h-5" : "h-7")} />
          {textoCargando}
        </span>
      ) : (
        <span className="inline-flex items-baseline">{rotular(children, compacto ? TAMANOS_COMPACTOS : TAMANOS)}</span>
      )}
    </button>
  )
}

/** La misma placa como enlace: para la acción principal que navega («Calificar»). */
export function EnlaceSello({
  href,
  compacto = false,
  className,
  children,
}: {
  href: Route
  compacto?: boolean
  className?: string
  children: string
}) {
  return (
    <Link href={href} aria-label={children} className={cn(clasesSello(compacto), className)}>
      <Placa />
      <span className="inline-flex items-baseline">{rotular(children, compacto ? TAMANOS_COMPACTOS : TAMANOS)}</span>
    </Link>
  )
}
