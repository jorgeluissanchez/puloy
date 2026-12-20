"use client"

import { useQuery } from "@tanstack/react-query"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import { Trophy } from "lucide-react"
import { supabaseNavegador } from "@/platform/supabase"
import { EnlaceContorno } from "@/shared/components/boton-contorno"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { EstadoVacio } from "@/shared/components/estado-vacio"
import { IconoCategoria } from "@/shared/components/icono-categoria"
import { Rotulo } from "@/shared/components/rotulo"
import { SelectorVista } from "@/shared/components/selector-vista"
import { formatearNoche, formatearRangoCorto } from "@/shared/lib/fechas"
import { eventoParaCalificarQuery } from "../../agrupaciones-del-evento/api/queries"
import { agruparPorCategoria, agruparPorNoche, siguientePorCalificar } from "../../agrupaciones-del-evento/model/orden"
import { PanelEventoJurado } from "../../agrupaciones-del-evento/pages/panel-evento-jurado"
import { Luna, ListaAgrupaciones } from "../../agrupaciones-del-evento/ui/lista-agrupaciones"
import { rutasEvaluacion } from "../../rutas"
import { misEventosQuery } from "../api/queries"
import { TarjetaEvento } from "../ui/tarjeta-evento"

/** Inicio del jurado: el collar con la siguiente agrupación y, debajo, todas las placas del evento. */
export function MisEventosPage() {
  const eventos = useQuery(misEventosQuery(supabaseNavegador()))
  const pedido = useSearchParams()?.get("evento")
  if (eventos.isPending) return <Cargando />
  if (eventos.isError) return <ErrorDeCarga />
  if (eventos.data.length === 0)
    return (
      <EstadoVacio
        titulo="Aún no tienes eventos asignados"
        texto="La administración te avisará cuando te asigne una noche para calificar."
      />
    )

  const activo =
    eventos.data.find((e) => e.id === pedido) ?? eventos.data.find((e) => e.calificacionHabilitada) ?? eventos.data[0]!
  const otros = eventos.data.filter((e) => e.id !== activo.id)

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6 lg:max-w-6xl lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start lg:gap-10">
      <div className="grid gap-6 lg:sticky lg:top-4">
        <PanelEventoJurado
          eventoId={activo.id}
          detalle={formatearRangoCorto(activo.inicio, activo.fin)}
          acciones={
            <EnlaceContorno href={rutasEvaluacion.ranking(activo.id)} icono={<Trophy aria-hidden className="size-5" />}>
              Ver ranking
            </EnlaceContorno>
          }
        />
      </div>
      <div className="grid content-start gap-8">
        <AgrupacionesDelEvento key={activo.id} eventoId={activo.id} />
        {otros.length > 0 ? (
          <section aria-labelledby="otros-eventos" className="grid gap-3">
            <Rotulo id="otros-eventos">Otros eventos</Rotulo>
            {otros.map((evento) => (
              <TarjetaEvento key={evento.id} evento={evento} />
            ))}
          </section>
        ) : null}
      </div>
    </div>
  )
}

function AgrupacionesDelEvento({ eventoId }: { eventoId: string }) {
  const [vista, setVista] = useState<"noche" | "categoria">("noche")
  const evento = useQuery(eventoParaCalificarQuery(supabaseNavegador(), eventoId))
  if (!evento.data) return null
  const secciones =
    vista === "noche"
      ? agruparPorNoche(evento.data.agrupaciones, formatearNoche)
      : agruparPorCategoria(evento.data.agrupaciones)
  const categorias = [...new Set(evento.data.agrupaciones.map((a) => a.categoria.nombre))].slice(0, 3)
  return (
    <section aria-labelledby="titulo-agrupaciones" className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Rotulo id="titulo-agrupaciones">Agrupaciones</Rotulo>
        <SelectorVista
          etiqueta="Agrupar por"
          valor={vista}
          onCambiar={setVista}
          opciones={[
            { valor: "noche", texto: "Por noche", icono: <Luna /> },
            {
              valor: "categoria",
              texto: "Por categoría",
              icono: (
                <span aria-hidden className="flex -space-x-1.5">
                  {categorias.map((c) => (
                    <IconoCategoria key={c} nombre={c} className="size-5" />
                  ))}
                </span>
              ),
            },
          ]}
        />
      </div>
      <ListaAgrupaciones
        eventoId={eventoId}
        secciones={secciones}
        detalle={vista === "noche" ? "categoria" : "noche"}
        siguienteId={
          evento.data.calificacionHabilitada ? siguientePorCalificar(evento.data.agrupaciones)?.id : undefined
        }
      />
    </section>
  )
}
