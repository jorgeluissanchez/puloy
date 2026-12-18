import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { rutasEvaluacion } from "../../rutas"
import { InsigniaEstado } from "../../shared/ui/insignia-estado"
import type { Seccion } from "../model/orden"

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
          <h2 id={`seccion-${seccion.clave}`} className="text-h3 font-sans font-semibold first-letter:uppercase">
            {seccion.titulo}
          </h2>
          <ul className="bg-card divide-y rounded-3xl border">
            {seccion.agrupaciones.map((agrupacion) => (
              <li key={agrupacion.id}>
                <Link
                  href={rutasEvaluacion.agrupacion(eventoId, agrupacion.id)}
                  className="hover:bg-accent flex min-h-14 items-center gap-3 px-4 py-3 first:rounded-t-3xl last:rounded-b-3xl"
                >
                  <span className="bg-muted grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums">
                    {agrupacion.orden}
                  </span>
                  <span className="grid flex-1">
                    <span className="font-medium">{agrupacion.nombre}</span>
                    <span className="text-muted-foreground text-sm">
                      {detalle === "categoria" ? agrupacion.categoria.nombre : `Noche del ${agrupacion.noche.slice(8)}`}
                    </span>
                  </span>
                  <InsigniaEstado estado={agrupacion.estado} />
                  <ChevronRight className="text-muted-foreground size-4" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
