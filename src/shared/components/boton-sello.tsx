"use client"

import type { Route } from "next"
import Link from "next/link"
import type { ComponentProps } from "react"
import { Maracas } from "@/shared/components/ilustraciones"
import { cn } from "@/shared/lib/utils"

interface Props extends ComponentProps<"button"> {
  cargando?: boolean
  textoCargando?: string
}

// Placa roja de la fecha del afiche (archivo 1), redibujada como fondo del botón.
const PLACA =
  "M627.758 405.698C647.34 403.05 663.555 404.01 669.803 409.305C677.97 416.273 680.378 441.758 654.308 441.758C651.548 441.758 639.293 442.838 617.79 440.558C582.593 436.83 534.78 438.998 513.885 441.758C490.935 444.765 480.488 442.718 474 438.03C461.145 428.895 470.273 412.065 474 409.185C480.488 404.01 495.623 403.05 514.845 405.698C547.755 410.025 601.575 409.185 627.758 405.698Z"
function clasesSello() {
  return cn(
    "group/sello relative isolate inline-flex min-h-12 w-full min-w-[120px] items-center justify-center gap-2 px-7 py-2 sm:w-auto",
    "font-sans text-[1.0625rem] leading-none font-bold text-white transition-transform duration-200 ease-out",
    "hover:scale-[1.03] hover:-rotate-[1.5deg] active:scale-[0.97] active:rotate-0",
    "focus-visible:outline-institucional focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-dashed",
    "disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:rotate-0",
  )
}

function Placa() {
  return (
    <svg viewBox="460 402 222 44" preserveAspectRatio="none" aria-hidden className="absolute inset-0 -z-10 size-full">
      <path d={PLACA} fill="#E10600" />
    </svg>
  )
}

/** Botón principal: placa roja ondulada del afiche con texto en la sans de la interfaz. */
export function BotonSello({
  cargando = false,
  textoCargando = "Un momento…",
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
      className={cn(clasesSello(), className)}
    >
      <Placa />
      {cargando ? (
        <span className="inline-flex items-center gap-2">
          <Maracas className="h-5 animate-pulse" />
          {textoCargando}
        </span>
      ) : (
        <span>{children}</span>
      )}
    </button>
  )
}

/** La misma placa como enlace: para la acción principal que navega («Calificar»). */
export function EnlaceSello({ href, className, children }: { href: Route; className?: string; children: string }) {
  return (
    <Link href={href} aria-label={children} className={cn(clasesSello(), className)}>
      <Placa />
      <span>{children}</span>
    </Link>
  )
}
