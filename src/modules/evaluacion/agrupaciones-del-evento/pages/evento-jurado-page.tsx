"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { ChevronLeft, Trophy } from "lucide-react"
import { supabaseNavegador } from "@/platform/supabase"
import { Rotulo } from "@/shared/components/rotulo"
import { SelectorVista } from "@/shared/components/selector-vista"
import { formatearNoche } from "@/shared/lib/fechas"
import { Button } from "@/shared/ui/button"
import { rutasEvaluacion } from "../../rutas"
import { eventoParaCalificarQuery } from "../api/queries"
import { agruparPorCategoria, agruparPorNoche } from "../model/orden"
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
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <Link
        href={rutasEvaluacion.misEventos}
        className="text-muted-foreground hover:text-foreground -mb-4 inline-flex min-h-11 w-fit items-center gap-1 text-sm font-medium"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Mis eventos
      </Link>
      <PanelEventoJurado
        eventoId={eventoId}
        acciones={
          <Button variant="outline" className="bg-card" render={<Link href={rutasEvaluacion.ranking(eventoId)} />}>
            <Trophy aria-hidden />
            Ver ranking
          </Button>
        }
      />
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
          />
        </section>
      ) : null}
    </div>
  )
}
