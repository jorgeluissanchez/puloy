"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { SelloEnviado } from "@/shared/components/ilustraciones"
import { formatearNoche } from "@/shared/lib/fechas"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { rutasEvaluacion } from "../../rutas"
import { eventoParaCalificarQuery } from "../api/queries"
import { ordenarPorNocheYOrden, siguientePorCalificar } from "../model/orden"
import { AbanicoAvance } from "../ui/abanico-avance"
import { TarjetaSiguiente } from "../ui/tarjeta-siguiente"

/** Cabecera de trabajo del jurado: evento, avance en abanico y la próxima agrupación. */
export function PanelEventoJurado({
  eventoId,
  enlazarNombre = false,
  detalle,
  acciones,
}: {
  eventoId: string
  enlazarNombre?: boolean
  detalle?: ReactNode
  acciones?: ReactNode
}) {
  const evento = useQuery(eventoParaCalificarQuery(supabaseNavegador(), eventoId))
  if (evento.isPending) return <Cargando />
  if (evento.isError) return <ErrorDeCarga />
  const e = evento.data
  const siguiente = e.calificacionHabilitada ? siguientePorCalificar(e.agrupaciones) : undefined

  return (
    <div className="grid gap-4">
      <section className="relative isolate overflow-hidden rounded-2xl border bg-white px-4 pt-4 pb-3">
        <CapaAfiche id="torito" className="absolute top-3 right-3 -z-10 w-20 rotate-3 sm:w-28" />
        <div className="flex items-start justify-between gap-3 pr-20 sm:pr-28">
          <div className="grid gap-0.5">
            <h1 className="text-h2 md:text-h1 leading-tight">
              {enlazarNombre ? (
                <Link href={rutasEvaluacion.evento(e.id)} className="hover:underline">
                  {e.nombre}
                </Link>
              ) : (
                e.nombre
              )}
            </h1>
            {detalle ? <p className="text-muted-foreground text-sm">{detalle}</p> : null}
          </div>
        </div>
        <AbanicoAvance agrupaciones={ordenarPorNocheYOrden(e.agrupaciones)} avance={e.avance} />
        {acciones ? <div className="mt-2 flex justify-center">{acciones}</div> : null}
      </section>

      {e.calificacionHabilitada ? null : (
        <Alert>
          <AlertTitle>Calificación cerrada</AlertTitle>
          <AlertDescription>
            La administración cerró la calificación de este evento. Puedes consultar lo que enviaste.
          </AlertDescription>
        </Alert>
      )}

      {siguiente ? (
        <TarjetaSiguiente
          agrupacion={siguiente}
          href={rutasEvaluacion.agrupacion(e.id, siguiente.id)}
          noche={formatearNoche(siguiente.noche)}
        />
      ) : e.calificacionHabilitada && e.avance.total > 0 ? (
        <section className="bg-card grid justify-items-center gap-2 rounded-xl border p-5 text-center">
          <SelloEnviado />
          <h2 className="text-lg">Calificaste todas las agrupaciones</h2>
          <p className="text-muted-foreground text-sm">Gracias. Puedes revisar cada calificación en la lista.</p>
        </section>
      ) : null}
    </div>
  )
}
