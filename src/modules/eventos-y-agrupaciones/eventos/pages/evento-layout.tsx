"use client"

import type { Route } from "next"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, ViewTransition, type ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { CalendarDays, ChevronLeft, MapPin, Pencil } from "lucide-react"
import { supabaseNavegador } from "@/platform/supabase"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { formatearRangoCorto } from "@/shared/lib/fechas"
import { cn } from "@/shared/lib/utils"
import { useHoy } from "@/shared/lib/use-hoy"
import { Button } from "@/shared/ui/button"
import { rutasAdmin } from "../../rutas"
import { useActualizarEvento } from "../api/mutations"
import { eventoQuery } from "../api/queries"
import { cuentaRegresiva } from "../model/cuenta-regresiva"
import { aValores } from "../model/evento"
import { FormEvento } from "../ui/form-evento"

export interface SeccionEvento {
  href: Route
  titulo: string
  icono: ReactNode
  contador?: ReactNode
}

/** Marco del evento: cabecera, navegación entre sus pantallas (lateral en escritorio) y la pantalla activa. */
export function EventoLayout({
  eventoId,
  secciones,
  children,
}: {
  eventoId: string
  secciones: readonly SeccionEvento[]
  children: ReactNode
}) {
  const ruta = usePathname()
  const [editando, setEditando] = useState(false)
  const hoy = useHoy()
  const evento = useQuery(eventoQuery(supabaseNavegador(), eventoId))
  const actualizar = useActualizarEvento(eventoId)

  if (evento.isPending) return <Cargando texto="Abriendo el evento…" />
  if (evento.isError) return <ErrorDeCarga />
  const e = evento.data
  const activa = secciones.findLast((s) => ruta === s.href || ruta.startsWith(`${s.href}/`))?.href

  return (
    <div className="grid gap-5">
      <header className="grid gap-2">
        <Link
          href={rutasAdmin.eventos}
          className="text-muted-foreground hover:text-foreground -ml-1 inline-flex min-h-10 w-fit items-center gap-1 px-1 text-sm font-medium"
        >
          <ChevronLeft className="size-4" aria-hidden />
          Eventos
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <ViewTransition name={`evento-${e.id}`} share="morph" default="none">
              <h1 className="leading-none">{e.nombre}</h1>
            </ViewTransition>
            <p className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-4" aria-hidden />
                {formatearRangoCorto(e.inicio, e.fin)}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-4" aria-hidden />
                {e.lugar}
              </span>
              {hoy ? (
                <span className="text-tradicion font-semibold">{cuentaRegresiva(e.inicio, e.fin, hoy)}</span>
              ) : null}
            </p>
          </div>
          <Button variant="outline" onClick={() => setEditando(true)}>
            <Pencil aria-hidden />
            Editar datos
          </Button>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
        <nav
          aria-label="Secciones del evento"
          className="bg-background/95 sticky top-[3.6rem] z-20 -mx-4 overflow-x-auto border-b px-4 py-2 backdrop-blur lg:static lg:mx-0 lg:self-start lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0"
        >
          <ul className="flex gap-1 lg:grid">
            {secciones.map((s) => {
              const actual = s.href === activa
              return (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    aria-current={actual ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors lg:whitespace-normal",
                      actual ? "bg-institucional text-white" : "hover:bg-muted text-foreground/80",
                    )}
                  >
                    <span aria-hidden className="shrink-0 [&_svg]:size-4">
                      {s.icono}
                    </span>
                    {s.titulo}
                    <span className="ml-auto">{s.contador}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="min-w-0">{children}</div>
      </div>

      <DialogoFormulario abierto={editando} onCerrar={() => setEditando(false)} titulo="Editar datos del evento">
        <FormEvento
          inicial={aValores(e)}
          textoGuardar="Guardar cambios"
          onGuardar={async (valores) => {
            await actualizar.mutateAsync(valores)
            setEditando(false)
            toast.success("Datos del evento guardados")
          }}
        />
      </DialogoFormulario>
    </div>
  )
}
