"use client"

import type { Route } from "next"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { enlaceActivo } from "@/shared/lib/enlace-activo"
import { cn } from "@/shared/lib/utils"

export function NavPrincipal({ enlaces }: { enlaces: ReadonlyArray<{ href: Route; texto: string }> }) {
  const ruta = usePathname()
  if (enlaces.length < 2) return null
  const actual = enlaceActivo(
    ruta,
    enlaces.map((e) => e.href),
  )
  return (
    <nav aria-label="Principal" className="flex items-center gap-1 rounded-full bg-white/10 p-1">
      {enlaces.map((enlace) => {
        const activo = enlace.href === actual
        return (
          <Link
            key={enlace.href}
            href={enlace.href}
            aria-current={activo ? "page" : undefined}
            className={cn(
              "relative inline-flex h-9 items-center rounded-full px-3.5 text-sm font-semibold transition-colors",
              "focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none",
              activo ? "text-institucional" : "text-white/80 hover:text-white",
            )}
          >
            {activo ? (
              <span
                aria-hidden
                className="bg-alegria absolute inset-0 -z-0 rounded-full [view-transition-name:indicador-nav]"
              />
            ) : null}
            <span className="relative">{enlace.texto}</span>
          </Link>
        )
      })}
    </nav>
  )
}
