"use client"

import { useQuery } from "@tanstack/react-query"
import { rutasEvaluacion } from "@/modules/evaluacion"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando } from "@/shared/components/estado-carga"
import { EstadoVacio } from "@/shared/components/estado-vacio"
import { ordenDeSalidaQuery, rankingQuery } from "../api/ranking"
import { PodioCategoria } from "../ui/podio-categoria"

export function RankingJuradoPage({ eventoId }: { eventoId: string }) {
  const ranking = useQuery(rankingQuery(supabaseNavegador(), eventoId))
  const ordenes = useQuery(ordenDeSalidaQuery(supabaseNavegador(), eventoId)).data
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6">
      <EncabezadoPagina
        titulo="Ranking"
        personaje="torito"
        volver={{ href: rutasEvaluacion.evento(eventoId), texto: "Agrupaciones" }}
        descripcion="Resultado por categoría con las calificaciones de todo el jurado. El veredicto es inapelable."
      />
      {ranking.isPending ? <Cargando /> : null}
      {ranking.isError ? (
        <EstadoVacio
          titulo={mensajeDeError(ranking.error)}
          texto="Cuando la administración lo publique, aquí se sabrá quién se lleva la noche."
        />
      ) : null}
      {ranking.data ? (
        <div className="grid gap-8 md:block md:columns-2 md:gap-8">
          {ranking.data.map((c) => (
            <PodioCategoria key={c.id} categoria={c} conJurados={false} ordenes={ordenes} />
          ))}
        </div>
      ) : null}
    </div>
  )
}
