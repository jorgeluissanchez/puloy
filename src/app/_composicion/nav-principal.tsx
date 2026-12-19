"use client"

import type { Route } from "next"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { TrazoPildora } from "@/shared/components/trazos"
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
    <nav aria-label="Principal" className="flex items-center gap-0.5">
      {enlaces.map((enlace) => {
        const activo = enlace.href === actual
        return (
          <Link
            key={enlace.href}
            href={enlace.href}
            aria-current={activo ? "page" : undefined}
            className={cn(
              "relative isolate inline-flex h-12 items-center px-3 text-[0.9375rem] font-bold transition-colors",
              "focus-visible:ring-ring/60 rounded-full focus-visible:ring-3 focus-visible:outline-none",
              activo ? "text-institucional" : "text-muted-foreground hover:text-institucional",
            )}
          >
            {activo ? (
              <span aria-hidden className="absolute inset-x-0 inset-y-1.5 -z-10 [view-transition-name:indicador-nav]">
                <TrazoPildora className="text-alegria" />
              </span>
            ) : null}
            {enlace.texto}
          </Link>
        )
      })}
    </nav>
  )
}
