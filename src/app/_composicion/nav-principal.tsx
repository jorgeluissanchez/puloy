"use client"

import type { Route } from "next"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import { BotonCerrarSesion } from "@/platform/sesion"
import { enlaceActivo } from "@/shared/lib/enlace-activo"
import { Emblema } from "@/shared/components/ilustraciones"
import { cn } from "@/shared/lib/utils"

export type IconoDock = "eventos" | "jurados" | "mis-eventos"

// Íconos a rotulador (24 × 24, solo trazo).
const ICONOS: Record<IconoDock, ReactNode> = {
  eventos: (
    <>
      <path d="M4.2 6.4c5.2-.6 10.4-.5 15.6.1.4 4.6.3 9.2-.2 13.8-5 .5-10 .4-15-.1-.6-4.6-.6-9.2-.4-13.8Z" />
      <path d="M4.4 10.6c5 .3 10.1.2 15.2-.1M8.4 3.6v4.6M15.6 3.4v4.8" />
      <path d="M12 13.2l.9 1.9 2 .2-1.5 1.3.5 2-1.9-1.1-1.8 1.1.4-2-1.5-1.3 2-.2Z" />
    </>
  ),
  jurados: (
    <>
      <path d="M9.4 3.8c2-.6 3.9.7 4.1 2.7.2 2-1.3 3.7-3.2 3.7S7 8.8 7.1 6.9c0-1.4 1-2.7 2.3-3.1Z" />
      <path d="M3.6 19.6c.4-3.7 2.9-6.4 6.4-6.5 3.2 0 5.8 2.5 6.4 6.2" />
      <path d="M16.4 4.6c1.6.3 2.7 1.7 2.5 3.3-.1 1.3-1 2.3-2.2 2.6M18.4 13.6c1.4.8 2.2 2.6 2.4 4.6" />
    </>
  ),
  "mis-eventos": (
    <>
      <path d="M8.2 3.2c2.6-.4 4.4 1.8 3.9 4.3-.4 2.2-2.6 3.4-4.6 2.8C5.3 9.7 4.6 7 5.6 5.1c.5-1 1.4-1.7 2.6-1.9Z" />
      <path d="M9.6 10.5 7.4 20.6" />
      <path d="M17 6.4c2.3.1 3.6 2.4 2.8 4.5-.7 1.9-2.8 2.7-4.6 1.9-1.9-.9-2.3-3.3-1.2-5 .7-.9 1.8-1.5 3-1.4Z" />
      <path d="M16.6 13.1l.8 8" />
    </>
  ),
}

// Placa del dock: muy redondeada y de borde irregular, estirada al ancho del contenido.
const PLACA = "M14 3 Q50 0 86 3 Q99 6 99 50 Q99 94 86 97 Q50 100 14 97 Q1 94 1 50 Q1 6 14 3 Z"

/** Oculta el dock al bajar en móvil y lo devuelve al subir; en calificar siempre se ve. */
function useDockVisible(siempre: boolean) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    if (siempre) return
    let ultimo = window.scrollY
    const alMover = () => {
      const y = window.scrollY
      if (Math.abs(y - ultimo) < 8) return
      setVisible(y < ultimo || y < 80 || window.innerWidth >= 768)
      ultimo = y
    }
    window.addEventListener("scroll", alMover, { passive: true })
    return () => window.removeEventListener("scroll", alMover)
  }, [siempre])
  return siempre || visible
}

/** Menú principal: un dock flotante, centrado abajo, en todos los tamaños. */
export function NavPrincipal({
  inicio,
  enlaces,
}: {
  inicio: Route
  enlaces: ReadonlyArray<{ href: Route; texto: string; icono: IconoDock }>
}) {
  const ruta = usePathname()
  const calificando = /^\/jurado\/eventos\/[^/]+\/agrupaciones\//.test(ruta)
  const visible = useDockVisible(calificando)
  const actual = enlaceActivo(
    ruta,
    enlaces.map((e) => e.href),
  )
  if (calificando) return null
  return (
    <div
      data-dock
      className={cn(
        "fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 mx-auto w-fit max-w-[calc(100vw-2rem)] transition-transform duration-300 ease-out motion-reduce:transition-none",
        !visible && "translate-y-[calc(100%+2rem)] focus-within:translate-y-0",
      )}
    >
      <div className="relative isolate flex items-center gap-1 px-2 py-1.5">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 -z-10 size-full">
          <path d={PLACA} fill="#0D2436" transform="translate(1.2 5)" />
          <path d={PLACA} fill="#FFFFFF" stroke="#0D2436" strokeWidth={2.6} vectorEffect="non-scaling-stroke" />
        </svg>
        <Link
          href={inicio}
          aria-label="Noche de Orquestas, inicio"
          className="grid size-12 shrink-0 place-items-center rounded-full] [&_svg]:size-8"
        >
          <Emblema />
        </Link>
        <span aria-hidden className="mr-1 h-8 w-0.5 rounded-full bg-[#0D2436]" />
        <nav aria-label="Principal" className="flex items-center gap-1">
          {enlaces.map((enlace) => {
            const activo = enlace.href === actual
            return (
              <Link
                key={enlace.href}
                href={enlace.href}
                aria-current={activo ? "page" : undefined}
                className={cn(
                  "group/item relative isolate inline-flex min-h-12 min-w-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-3 text-xs font-bold text-[#0D2436] sm:flex-row sm:gap-2 sm:px-4 sm:text-base",
                  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0D2436] focus-visible:outline-dashed",
                )}
              >
                {activo ? (
                  <span aria-hidden className="absolute inset-0 z-0 rounded-2xl bg-[#FFC603] dock-pastilla" />
                ) : null}
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  className={cn(
                    "relative z-[1] size-6 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
                    activo ? "dock-icono-activo" : "group-hover/item:-rotate-12",
                  )}
                >
                  {ICONOS[enlace.icono]}
                </svg>
                <span className="relative z-[1]">
                  {enlace.texto}
                  {activo ? null : (
                    <svg
                      aria-hidden
                      viewBox="0 0 100 6"
                      preserveAspectRatio="none"
                      className="subrayado-hover absolute inset-x-0 -bottom-1.5 h-1.5 w-full"
                    >
                      <path
                        d="M2 4C30 1.5 60 5 98 2.5"
                        pathLength="1"
                        fill="none"
                        stroke="#FFC603"
                        strokeWidth="4"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  )}
                </span>
              </Link>
            )
          })}
        </nav>
        <span aria-hidden className="mx-1 h-8 w-0.5 rounded-full bg-[#0D2436]" />
        <BotonCerrarSesion />
      </div>
    </div>
  )
}
