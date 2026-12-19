"use client"

import { BotonVolver, EnlaceContorno } from "@/shared/components/boton-contorno"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { Trophy } from "lucide-react"
import { supabaseNavegador } from "@/platform/supabase"
import { Rotulo } from "@/shared/components/rotulo"
import { SelectorVista } from "@/shared/components/selector-vista"
import { formatearNoche } from "@/shared/lib/fechas"
import { rutasEvaluacion } from "../../rutas"
import { eventoParaCalificarQuery } from "../api/queries"
import { agruparPorCategoria, agruparPorNoche, siguientePorCalificar } from "../model/orden"
import { ListaAgrupaciones } from "../ui/lista-agrupaciones"
import { PanelEventoJurado } from "./panel-evento-jurado"

export function EventoJuradoPage({ eventoId }: { eventoId: string }) {
  const [vista, setVista] = useState<"noche" | "categoria">("noche")
  const evento = useQuery(eventoParaCalificarQuery(supabaseNavegador(), eventoId))
  const secciones = evento.data
    ? vista === "noche"
      ? agruparPorNoche(evento.data.agrupaciones, formatearNoche)
      : agruparPorCategoria(evento.data.agrupaciones)
    : []

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6 lg:max-w-none lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-10">
      <div className="lg:sticky lg:top-4">
        <PanelEventoJurado
          eventoId={eventoId}
          acciones={
            <>
              <BotonVolver href={rutasEvaluacion.misEventos} destino="Mis eventos" />
              <EnlaceContorno
                href={rutasEvaluacion.ranking(eventoId)}
                icono={<Trophy aria-hidden className="size-5" />}
              >
                Ver ranking
              </EnlaceContorno>
            </>
          }
        />
      </div>
      {evento.data ? (
        <section aria-labelledby="titulo-agrupaciones" className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Rotulo id="titulo-agrupaciones">Todas las agrupaciones</Rotulo>
            <SelectorVista
              etiqueta="Agrupar por"
              valor={vista}
              onCambiar={setVista}
              opciones={[
                { valor: "noche", texto: "Por noche" },
                { valor: "categoria", texto: "Por categoría" },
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
      ) : null}
    </div>
  )
}
