import type { Route } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Rotulo } from "@/shared/components/rotulo"
import { Button } from "@/shared/ui/button"
import { InsigniaEstado } from "../../shared/ui/insignia-estado"
import type { AgrupacionDelJurado } from "../model/orden"

/** La acción principal del jurado: la próxima agrupación en orden de salida. */
export function TarjetaSiguiente({
  agrupacion,
  href,
  noche,
}: {
  agrupacion: AgrupacionDelJurado
  href: Route
  noche: string
}) {
  return (
    <section aria-labelledby="siguiente-titulo" className="bg-card grid gap-4 rounded-xl border p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <Rotulo id="siguiente-titulo">Siguiente por calificar</Rotulo>
        {agrupacion.estado === "anulada" ? <InsigniaEstado estado="anulada" /> : null}
      </div>
      <div className="flex items-center gap-4">
        <span className="text-tradicion w-14 shrink-0 text-center text-5xl leading-none font-black tabular-nums">
          {String(agrupacion.orden).padStart(2, "0")}
        </span>
        <div className="grid min-w-0 border-l pl-4">
          <p className="text-lg leading-tight font-semibold">{agrupacion.nombre}</p>
          <p className="text-muted-foreground text-sm first-letter:uppercase">
            {agrupacion.categoria.nombre} · {noche}
          </p>
        </div>
      </div>
      <Button size="lg" className="h-14 w-full text-base" render={<Link href={href} />}>
        Calificar
        <ArrowRight aria-hidden />
      </Button>
    </section>
  )
}
