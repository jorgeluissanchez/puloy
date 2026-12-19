import type { Route } from "next"
import Link from "next/link"
import { Suspense, ViewTransition, type ReactNode } from "react"
import { BotonCerrarSesion } from "@/platform/sesion"
import { AvisoConexion } from "@/shared/components/aviso-conexion"
import { FondoCarnaval } from "@/shared/components/fondo-carnaval"
import { Emblema } from "@/shared/components/ilustraciones"
import { TrazoSubrayado } from "@/shared/components/trazos"
import { Logotipo } from "./logotipo"
import { NavPrincipal } from "./nav-principal"

interface Props {
  inicio: Route
  enlaces: ReadonlyArray<{ href: Route; texto: string }>
  children: ReactNode
}

/** Marco de las zonas privadas: papel blanco del afiche, marca, navegación y salida. Mobile first. */
export function Marco({ inicio, enlaces, children }: Props) {
  return (
    <div className="relative isolate grid min-h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr]">
      <FondoCarnaval />
      <a
        href="#contenido"
        className="bg-card text-institucional sr-only z-50 rounded-md px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:ring-3"
      >
        Saltar al contenido
      </a>
      <header className="text-institucional sticky top-0 z-40 bg-white/92 pt-[env(safe-area-inset-top)] backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-[96rem] items-center justify-between gap-2 px-[max(1rem,env(safe-area-inset-left))] lg:px-10">
          <Link
            href={inicio}
            className="group focus-visible:ring-ring/60 flex min-h-12 items-center gap-2.5 rounded-md focus-visible:ring-3 focus-visible:outline-none"
          >
            <Emblema />
            <span className={enlaces.length > 1 ? "grid leading-tight max-[409px]:sr-only" : "grid leading-tight"}>
              <Logotipo texto="Noche de Orquestas" />
              <span className="text-muted-foreground hidden font-mono text-[0.65rem] tracking-wider uppercase sm:block">
                Carnaval de Barranquilla · 2027
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <Suspense fallback={null}>
              <NavPrincipal enlaces={enlaces} />
            </Suspense>
            <BotonCerrarSesion />
          </div>
        </div>
        <TrazoSubrayado className="text-tradicion -mt-1.5 h-2.5" />
        <AvisoConexion />
      </header>
      <main
        id="contenido"
        tabIndex={-1}
        className="mx-auto w-full max-w-[96rem] min-w-0 px-[max(1rem,env(safe-area-inset-left))] pt-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] focus:outline-none md:px-6 md:pt-8 lg:px-10"
      >
        <ViewTransition update="pagina" enter="pagina" default="none">
          <div>{children}</div>
        </ViewTransition>
      </main>
    </div>
  )
}
