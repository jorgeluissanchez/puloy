"use client"

import { useQuery } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { EstadoVacio } from "@/shared/components/estado-vacio"
import { Rotulo } from "@/shared/components/rotulo"
import { formatearRangoCorto } from "@/shared/lib/fechas"
import { EnlaceContorno } from "@/shared/components/boton-contorno"
import { PanelEventoJurado } from "../../agrupaciones-del-evento/pages/panel-evento-jurado"
import { rutasEvaluacion } from "../../rutas"
import { misEventosQuery } from "../api/queries"
import { TarjetaEvento } from "../ui/tarjeta-evento"

/** Al abrir, el evento en curso y la próxima agrupación; los demás eventos debajo. */
export function MisEventosPage() {
  const eventos = useQuery(misEventosQuery(supabaseNavegador()))
  if (eventos.isPending) return <Cargando />
  if (eventos.isError) return <ErrorDeCarga />
  if (eventos.data.length === 0)
    return (
      <EstadoVacio
        titulo="Aún no tienes eventos asignados"
        texto="La administración te avisará cuando te asigne una noche para calificar."
      />
    )

  const activo = eventos.data.find((e) => e.calificacionHabilitada) ?? eventos.data[0]!
  const otros = eventos.data.filter((e) => e.id !== activo.id)

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <PanelEventoJurado
        eventoId={activo.id}
        enlazarNombre
        detalle={formatearRangoCorto(activo.inicio, activo.fin)}
        acciones={
          <EnlaceContorno
            href={rutasEvaluacion.evento(activo.id)}
            className="px-4 text-sm whitespace-nowrap sm:text-base"
          >
            Ver todas las agrupaciones
          </EnlaceContorno>
        }
      />
      {otros.length > 0 ? (
        <section aria-labelledby="otros-eventos" className="grid gap-3">
          <Rotulo id="otros-eventos">Otros eventos</Rotulo>
          {otros.map((evento) => (
            <TarjetaEvento key={evento.id} evento={evento} />
          ))}
        </section>
      ) : null}
    </div>
  )
}
