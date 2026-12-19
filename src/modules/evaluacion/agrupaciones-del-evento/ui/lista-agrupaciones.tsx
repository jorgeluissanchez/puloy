import Link from "next/link"
import { ViewTransition } from "react"
import { ChevronRight } from "lucide-react"
import { formatearNoche } from "@/shared/lib/fechas"
import { cn } from "@/shared/lib/utils"
import { rutasEvaluacion } from "../../rutas"
import type { EstadoAgrupacion } from "../../shared/model/estado"
import { InsigniaEstado } from "../../shared/ui/insignia-estado"
import type { Seccion } from "../model/orden"

const punto: Record<EstadoAgrupacion, string> = {
  enviada: "border-rio bg-rio",
  pendiente: "border-alegria bg-card",
  anulada: "border-input bg-muted",
  descalificada: "border-destructive bg-destructive",
}

/** La noche como un hilo: cada agrupación es una parada en orden de salida; las enviadas quedan encendidas. */
export function ListaAgrupaciones({
  eventoId,
  secciones,
  detalle,
}: {
  eventoId: string
  secciones: Seccion[]
  detalle: "categoria" | "noche"
}) {
  return (
    <div className="grid gap-6">
      {secciones.map((seccion) => (
        <section key={seccion.clave} aria-labelledby={`seccion-${seccion.clave}`} className="grid gap-2">
          <h3 id={`seccion-${seccion.clave}`} className="text-base font-semibold first-letter:uppercase">
            {seccion.titulo}
            <span className="text-muted-foreground font-normal"> · {seccion.agrupaciones.length}</span>
          </h3>
          <ol className="before:bg-border relative grid gap-2 pl-7 before:absolute before:top-3 before:bottom-3 before:left-[0.6rem] before:w-0.5 before:rounded-full">
            {seccion.agrupaciones.map((agrupacion) => (
              <li key={agrupacion.id} className="relative">
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-1/2 -left-[1.4rem] size-3.5 -translate-y-1/2 rounded-full border-2",
                    punto[agrupacion.estado],
                  )}
                />
                <Link
                  href={rutasEvaluacion.agrupacion(eventoId, agrupacion.id)}
                  className="bg-card hover:border-institucional/30 focus-visible:ring-ring/60 flex min-h-16 items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors focus-visible:ring-3 focus-visible:outline-none"
                >
                  <span className="text-muted-foreground w-7 shrink-0 text-center font-mono text-sm font-bold tabular-nums">
                    {String(agrupacion.orden).padStart(2, "0")}
                  </span>
                  <span className="grid min-w-0 flex-1">
                    <ViewTransition name={`agrupacion-${agrupacion.id}`} share="morph" default="none">
                      <span className="line-clamp-2 leading-snug font-medium">{agrupacion.nombre}</span>
                    </ViewTransition>
                    <span className="text-muted-foreground truncate text-sm first-letter:uppercase">
                      {detalle === "categoria" ? agrupacion.categoria.nombre : formatearNoche(agrupacion.noche)}
                    </span>
                  </span>
                  <InsigniaEstado estado={agrupacion.estado} />
                  <ChevronRight className="text-muted-foreground hidden size-4 shrink-0 sm:block" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
