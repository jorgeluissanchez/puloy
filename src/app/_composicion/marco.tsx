import type { Route } from "next"
import { Suspense, ViewTransition, type ReactNode } from "react"
import { AvisoConexion } from "@/shared/components/aviso-conexion"
import { FondoCarnaval } from "@/shared/components/fondo-carnaval"
import { SinTransicionAlVolver } from "@/shared/components/sin-transicion-al-volver"
import { NavPrincipal, type IconoDock } from "./nav-principal"

interface Props {
  inicio: Route
  enlaces: ReadonlyArray<{ href: Route; texto: string; icono: IconoDock }>
  children: ReactNode
}

/** Marco de las zonas privadas: papel blanco del afiche, contenido arriba y dock con la marca abajo. Mobile first. */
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
      <AvisoConexion />
      <SinTransicionAlVolver />
      <Suspense fallback={null}>
        <NavPrincipal inicio={inicio} enlaces={enlaces} />
      </Suspense>
      <main
        id="contenido"
        tabIndex={-1}
        className="mx-auto w-full max-w-[96rem] min-w-0 px-[max(1rem,env(safe-area-inset-left))] pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(7.5rem+env(safe-area-inset-bottom))] focus:outline-none md:px-6 md:pt-[calc(1.5rem+env(safe-area-inset-top))] lg:px-10"
      >
        <ViewTransition update="pagina" enter="pagina" default="none">
          <div>{children}</div>
        </ViewTransition>
        <footer className="text-institucional mt-12 text-center text-sm font-semibold">
          Desarrollado por{" "}
          <a
            href="https://dei-tec.com"
            target="_blank"
            rel="noopener"
            className="underline decoration-[#E10600] decoration-2 underline-offset-4 hover:text-[#E10600]"
          >
            Dei Tec
          </a>
        </footer>
      </main>
    </div>
  )
}
