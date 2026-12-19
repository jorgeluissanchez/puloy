import type { ReactNode } from "react"
import { CapaAfiche } from "./capa-afiche"
import { FondoCarnaval } from "./fondo-carnaval"
import { TrazoSubrayado } from "./trazos"

/** Pantalla completa para 404 y errores: un personaje del afiche, qué pasó y el siguiente paso. */
export function PantallaAviso({
  personaje,
  rotulo,
  titulo,
  texto,
  acciones,
}: {
  personaje: "torito" | "perro"
  rotulo: string
  titulo: string
  texto: ReactNode
  acciones: ReactNode
}) {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center px-[max(1.25rem,env(safe-area-inset-left))] pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <FondoCarnaval />
      <div className="grid w-full max-w-md justify-items-center gap-4 text-center landscape:max-md:max-w-2xl landscape:max-md:grid-cols-[auto_1fr] landscape:max-md:text-left">
        <CapaAfiche
          id={personaje}
          preload
          className="w-[min(15rem,60vw)] landscape:max-md:row-span-4 landscape:max-md:w-[34vh]"
        />
        <p className="text-tradicion font-titulo text-xl">{rotulo}</p>
        <h1 className="relative inline-block pb-2 text-balance">
          {titulo}
          <TrazoSubrayado className="text-tradicion absolute inset-x-0 bottom-0 h-2.5" />
        </h1>
        <p className="text-muted-foreground">{texto}</p>
        <div className="flex w-full flex-wrap justify-center gap-3 landscape:max-md:justify-start">{acciones}</div>
      </div>
    </main>
  )
}
