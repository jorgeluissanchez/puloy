import Link from "next/link"
import type { Route } from "next"
import { formatearNoche } from "@/shared/lib/fechas"
import { Button } from "@/shared/ui/button"
import { puedeBorrarAgrupacion, type AgrupacionAdmin } from "../model/agrupacion"

interface Props {
  agrupaciones: readonly AgrupacionAdmin[]
  enlace: (grupoId: string) => Route
  onEditar: (a: AgrupacionAdmin) => void
  onBorrar: (a: AgrupacionAdmin) => void
}

/** Un color por categoría, para leer el cartel de un vistazo (texto siempre Institucional). */
const COLORES_CATEGORIA = [
  "bg-tradicion/15 border-tradicion",
  "bg-alegria/30 border-alegria",
  "bg-rio/20 border-rio",
  "bg-sostenibilidad/20 border-sostenibilidad",
  "bg-muted border-institucional",
]

/** El programa como cartel de la noche: el orden de salida sobre un hilo, cada categoría con su color. */
export function ListaAgrupacionesAdmin({ agrupaciones, enlace, onEditar, onBorrar }: Props) {
  const noches = [...new Set(agrupaciones.map((a) => a.noche))]
  const categorias = [...new Set(agrupaciones.map((a) => a.categoria.id))]
  const color = (id: string) => COLORES_CATEGORIA[categorias.indexOf(id) % COLORES_CATEGORIA.length]
  return (
    <div className="grid gap-6">
      {noches.map((noche) => (
        <section key={noche} className="grid gap-2" aria-label={formatearNoche(noche)}>
          <h3 className="flex items-baseline gap-2 first-letter:uppercase">
            <span className="font-titulo text-2xl first-letter:uppercase">{formatearNoche(noche)}</span>
            <span className="text-muted-foreground text-sm">
              {agrupaciones.filter((a) => a.noche === noche).length} en tarima
            </span>
          </h3>
          <ol className="before:bg-border relative grid gap-2 pl-7 before:absolute before:top-4 before:bottom-4 before:left-[0.6rem] before:w-0.5">
            {agrupaciones
              .filter((a) => a.noche === noche)
              .map((a) => (
                <li
                  key={a.id}
                  className="bg-card relative flex flex-wrap items-center gap-3 sm:flex-nowrap rounded-xl border px-4 py-3"
                >
                  <span
                    aria-hidden
                    className={`absolute top-1/2 -left-[1.45rem] size-3.5 -translate-y-1/2 rounded-full border-2 ${a.descalificada ? "border-destructive bg-destructive" : "border-institucional bg-card"}`}
                  />
                  <span className="text-muted-foreground w-7 shrink-0 text-center font-mono text-sm font-bold tabular-nums">
                    {String(a.orden).padStart(2, "0")}
                  </span>
                  <span className="grid min-w-0 flex-1 basis-48">
                    <Link href={enlace(a.id)} className="font-medium hover:underline">
                      {a.nombre}
                    </Link>
                    <span className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                      <span
                        className={`text-institucional rounded-full border px-2 text-xs font-semibold ${color(a.categoria.id)}`}
                      >
                        {a.categoria.nombre}
                      </span>
                      {a.calificaciones} calificaciones
                      {a.descalificada ? " · Descalificada" : ""}
                    </span>
                  </span>
                  <span className="ml-auto flex gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      render={<Link href={enlace(a.id)} />}
                      aria-label={`Ver detalle de ${a.nombre}`}
                    >
                      Ver detalle
                    </Button>
                    <Button variant="ghost" size="sm" aria-label={`Editar ${a.nombre}`} onClick={() => onEditar(a)}>
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Borrar ${a.nombre}`}
                      disabled={!puedeBorrarAgrupacion(a)}
                      title={puedeBorrarAgrupacion(a) ? undefined : "Tiene calificaciones: no se puede borrar"}
                      onClick={() => onBorrar(a)}
                    >
                      Borrar
                    </Button>
                  </span>
                </li>
              ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
