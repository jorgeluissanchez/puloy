import type { Route } from "next"
import Link from "next/link"
import { Suspense, ViewTransition, type ReactNode } from "react"
import { BotonCerrarSesion } from "@/platform/sesion"
import { AvisoConexion } from "@/shared/components/aviso-conexion"
import { Emblema, GuardaRombos } from "@/shared/components/ilustraciones"
import { Mariposa } from "@/shared/components/mariposa"
import { Logotipo } from "./logotipo"
import { NavPrincipal } from "./nav-principal"

interface Props {
  inicio: Route
  enlaces: ReadonlyArray<{ href: Route; texto: string }>
  children: ReactNode
}

/** Marco de las zonas privadas: marca, navegación y salida. Mobile first. */
export function Marco({ inicio, enlaces, children }: Props) {
  return (
    <div className="grid min-h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr]">
      <a
        href="#contenido"
        className="bg-card text-institucional sr-only z-50 rounded-md px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:ring-3"
      >
        Saltar al contenido
      </a>
      <header className="bg-institucional sticky top-0 z-40 text-white">
        <div className="mx-auto flex h-16 w-full max-w-[96rem] items-center justify-between gap-2 px-4 lg:px-10">
          <Link
            href={inicio}
            className="group flex items-center gap-2.5 rounded-md focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none"
          >
            <Emblema />
            <span className="grid leading-tight">
              <Logotipo texto="Noche de Orquestas" />
              <span className="hidden font-mono text-[0.65rem] tracking-wider text-white/70 uppercase sm:block">
                Carnaval de Barranquilla · 2027
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-1 [&_button]:text-white [&_button:hover]:bg-white/10">
            <Suspense fallback={null}>
              <NavPrincipal enlaces={enlaces} />
            </Suspense>
            <BotonCerrarSesion />
          </div>
        </div>
        <GuardaRombos />
        <AvisoConexion />
      </header>
      <Mariposa />
      <main
        id="contenido"
        tabIndex={-1}
        className="mx-auto focus:outline-none w-full max-w-[96rem] min-w-0 px-4 pt-5 pb-10 md:px-6 md:pt-8 lg:px-10"
      >
        <ViewTransition update="pagina" enter="pagina" default="none">
          <div>{children}</div>
        </ViewTransition>
      </main>
    </div>
  )
}
