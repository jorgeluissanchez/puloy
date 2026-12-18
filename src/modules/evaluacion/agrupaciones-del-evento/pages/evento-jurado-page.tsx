"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { supabaseNavegador } from "@/platform/supabase"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { SelectorVista } from "@/shared/components/selector-vista"
import { formatearNoche } from "@/shared/lib/fechas"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { Button } from "@/shared/ui/button"
import { rutasEvaluacion } from "../../rutas"
import { eventoParaCalificarQuery } from "../api/queries"
import { agruparPorCategoria, agruparPorNoche } from "../model/orden"
import { ListaAgrupaciones } from "../ui/lista-agrupaciones"

export function EventoJuradoPage({ eventoId }: { eventoId: string }) {
  const [vista, setVista] = useState<"noche" | "categoria">("noche")
  const evento = useQuery(eventoParaCalificarQuery(supabaseNavegador(), eventoId))

  if (evento.isPending) return <Cargando />
  if (evento.isError) return <ErrorDeCarga />

  const { data } = evento
  const secciones =
    vista === "noche" ? agruparPorNoche(data.agrupaciones, formatearNoche) : agruparPorCategoria(data.agrupaciones)

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <EncabezadoPagina
        titulo={data.nombre}
        escena
        volver={{ href: rutasEvaluacion.misEventos, texto: "Mis eventos" }}
        descripcion={`${data.avance.enviadas} de ${data.avance.total} agrupaciones calificadas`}
        acciones={
          <Button variant="secondary" render={<Link href={rutasEvaluacion.ranking(eventoId)} />}>
            Ranking
          </Button>
        }
      />
      {data.calificacionHabilitada ? null : (
        <Alert>
          <AlertDescription>
            La calificación de este evento está cerrada. Puedes consultar lo que enviaste.
          </AlertDescription>
        </Alert>
      )}
      <SelectorVista
        etiqueta="Ordenar por"
        valor={vista}
        onCambiar={setVista}
        opciones={[
          { valor: "noche", texto: "Por noche" },
          { valor: "categoria", texto: "Por categoría" },
        ]}
      />
      <ListaAgrupaciones
        eventoId={eventoId}
        secciones={secciones}
        detalle={vista === "noche" ? "categoria" : "noche"}
      />
    </div>
  )
}
