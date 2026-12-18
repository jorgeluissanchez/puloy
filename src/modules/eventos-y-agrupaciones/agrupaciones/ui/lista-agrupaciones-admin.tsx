import Link from "next/link"
import type { Route } from "next"
import { Pencil, Trash2 } from "lucide-react"
import { formatearNoche } from "@/shared/lib/fechas"
import { Button } from "@/shared/ui/button"
import { puedeBorrarAgrupacion, type AgrupacionAdmin } from "../model/agrupacion"

interface Props {
  agrupaciones: readonly AgrupacionAdmin[]
  enlace: (grupoId: string) => Route
  onEditar: (a: AgrupacionAdmin) => void
  onBorrar: (a: AgrupacionAdmin) => void
}

export function ListaAgrupacionesAdmin({ agrupaciones, enlace, onEditar, onBorrar }: Props) {
  const noches = [...new Set(agrupaciones.map((a) => a.noche))]
  return (
    <div className="grid gap-6">
      {noches.map((noche) => (
        <section key={noche} className="grid gap-2" aria-label={formatearNoche(noche)}>
          <h3 className="first-letter:uppercase">{formatearNoche(noche)}</h3>
          <ul className="bg-card divide-y rounded-3xl border">
            {agrupaciones
              .filter((a) => a.noche === noche)
              .map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="bg-muted grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums">
                    {a.orden}
                  </span>
                  <span className="grid flex-1">
                    <Link href={enlace(a.id)} className="font-medium hover:underline">
                      {a.nombre}
                    </Link>
                    <span className="text-muted-foreground text-sm">
                      {a.categoria.nombre} · {a.calificaciones} calificaciones
                      {a.descalificada ? " · Descalificada" : ""}
                    </span>
                  </span>
                  <Button variant="ghost" size="icon" aria-label={`Editar ${a.nombre}`} onClick={() => onEditar(a)}>
                    <Pencil aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Borrar ${a.nombre}`}
                    disabled={!puedeBorrarAgrupacion(a)}
                    title={puedeBorrarAgrupacion(a) ? undefined : "Tiene calificaciones: no se puede borrar"}
                    onClick={() => onBorrar(a)}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
