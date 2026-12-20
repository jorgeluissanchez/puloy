"use client"

import type { Route } from "next"
import Link from "next/link"
import type { ComponentProps, MouseEvent, ReactNode } from "react"
import { cn } from "@/shared/lib/utils"

// La placa del BotonSello, solo en contorno de tinta: secundaria, no compite con el rojo.
const PLACA = "M5 9 Q30 2 55 5 T96 7 Q99 50 96 92 Q60 98 30 95 T4 93 Q1 50 5 9 Z"

export const claseContorno =
  "boton-contorno relative isolate inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-transparent min-w-[120px] px-6 py-2 font-sans text-[1.0625rem] font-bold text-[#0d2436] transition-transform duration-200 hover:-rotate-1 hover:scale-[1.02] hover:bg-transparent active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-dashed focus-visible:outline-[#0d2436] disabled:cursor-not-allowed disabled:hover:rotate-0 disabled:hover:scale-100"

/** Fondo blanco sólido con contorno de rotulador en dos pasadas. Va dentro de un elemento `relative isolate`. */
export function PlacaContorno() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 -z-10 size-full">
      <path d={PLACA} fill="#FFFFFF" stroke="#0d2436" strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
      <path
        d="M6 6 Q40 4 70 6 T97 10 Q97 60 94 95 Q50 96 8 96 Q3 60 6 6 Z"
        fill="none"
        stroke="#0d2436"
        strokeWidth={1}
        strokeDasharray="30 6 12 4"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/** Rotulador dibujado a mano: al pasar por encima hace un garabato. */
export function IconoRotulador() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-5 shrink-0"
    >
      <path className="rotulador-cuerpo" d="M15.6 3.6c1.4-.9 3.3-.6 4.2.7.9 1.3.6 3-.6 4L9.4 17.1l-4.6 1.4 1.2-4.7Z" />
      <path d="M13.8 5.3l4.6 4" />
      <path className="rotulador-garabato" d="M3 21.2c1.6-.9 2.8.6 4.2-.3 1.3-.8 2.4.7 3.8-.1" stroke="#E10600" />
    </svg>
  )
}

interface PropsBoton extends ComponentProps<"button"> {
  icono?: ReactNode
  /** Acción destructiva secundaria: texto e ícono en rojo vivo, misma placa de tinta. */
  peligro?: boolean
}

/** Señal de alto dibujada a mano para acciones destructivas. */
export function IconoPeligro() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-5 shrink-0"
    >
      <path d="M12.2 3.1c5-.3 8.9 3.6 8.7 8.8-.2 4.9-4 8.6-8.9 8.5-5-.1-8.7-4-8.5-9 .2-4.6 3.9-8 8.7-8.3Z" />
      <path d="M6.1 6.4c4 3.6 7.9 7.3 11.6 11.3" />
    </svg>
  )
}

export function BotonContorno({ icono, peligro, className, children, type = "button", ...props }: PropsBoton) {
  return (
    <button type={type} {...props} className={cn(claseContorno, peligro && "text-[#E10600]", className)}>
      <PlacaContorno />
      {icono}
      {children}
    </button>
  )
}

/** El mismo contorno como enlace; con `externo` usa un `<a>` normal (p. ej. un PDF que genera un Route Handler). */
export function EnlaceContorno({
  href,
  icono,
  children,
  externo = false,
  className,
  "aria-label": etiqueta,
}: {
  href: string
  icono?: ReactNode
  children: ReactNode
  externo?: boolean
  className?: string
  "aria-label"?: string
}) {
  const contenido = (
    <>
      <PlacaContorno />
      {icono}
      {children}
    </>
  )
  return externo ? (
    <a href={href} target="_blank" rel="noopener" aria-label={etiqueta} className={cn(claseContorno, className)}>
      {contenido}
    </a>
  ) : (
    <Link href={href as Route} aria-label={etiqueta} className={cn(claseContorno, className)}>
      {contenido}
    </Link>
  )
}

/** Retorno al padre lógico de la ruta: placa de tinta neutra con flecha dibujada; el destino va en el aria-label. */
export function BotonVolver({
  href,
  destino,
  className,
  onClick,
}: {
  href: Route
  destino: string
  className?: string
  onClick?: (evento: MouseEvent<HTMLAnchorElement>) => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label={`Volver a ${destino}`}
      className={cn(claseContorno, "min-w-0", className)}
    >
      <PlacaContorno />
      <svg viewBox="0 0 24 24" aria-hidden className="size-5 shrink-0">
        <path
          d="M15.5 4.5c-3 2.5-5.6 4.9-7.6 7.4 2.2 2.6 4.7 5 7.4 7.6"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Volver
    </Link>
  )
}

/** Volver redondo de cabecera: solo la flecha en tinta, 44 px; el destino va en el aria-label. */
export function BotonVolverRedondo({
  href,
  etiqueta,
  onClick,
}: {
  href: Route
  etiqueta: string
  onClick?: (evento: MouseEvent<HTMLAnchorElement>) => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label={etiqueta}
      className="text-institucional grid size-11 shrink-0 place-items-center rounded-full border-[2.5px] border-[#0D2436] bg-white shadow-[2px_2px_0_#0D2436] transition-transform hover:-rotate-6 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-[#0d2436] motion-reduce:transition-none"
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-6">
        <path
          d="M15.5 4.5c-3 2.5-5.6 4.9-7.6 7.4 2.2 2.6 4.7 5 7.4 7.6"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Link>
  )
}
