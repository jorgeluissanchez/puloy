import type { Route } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { BotonCerrarSesion } from "@/platform/sesion"
import { MarcaCarnaval } from "@/shared/components/marca-carnaval"

interface Props {
  inicio: Route
  enlaces: ReadonlyArray<{ href: Route; texto: string }>
  children: ReactNode
}

/** Marco de las zonas privadas: marca, navegación y salida. Mobile first. */
export function Marco({ inicio, enlaces, children }: Props) {
  return (
    <div className="grid min-h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr]">
      <header className="bg-institucional relative text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link href={inicio} aria-label="Inicio">
            <MarcaCarnaval compacta />
          </Link>
          <nav aria-label="Principal" className="flex flex-wrap items-center gap-1">
            {enlaces.map((enlace) => (
              <Link
                key={enlace.href}
                href={enlace.href}
                className="rounded-full px-3 py-2 text-sm transition-colors duration-150 hover:bg-white/10"
              >
                {enlace.texto}
              </Link>
            ))}
            <BotonCerrarSesion />
          </nav>
        </div>
        <div aria-hidden className="cinta-carnaval h-1 w-full" />
      </header>
      <main className="mx-auto w-full max-w-6xl min-w-0 p-4 md:p-6">{children}</main>
    </div>
  )
}
