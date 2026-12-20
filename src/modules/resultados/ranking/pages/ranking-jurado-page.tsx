"use client"

import { useQuery } from "@tanstack/react-query"
import { rutasEvaluacion } from "@/modules/evaluacion"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { CabeceraSticky } from "@/shared/components/cabecera-sticky"
import { Cargando } from "@/shared/components/estado-carga"
import { EstadoVacio } from "@/shared/components/estado-vacio"
import { ordenDeSalidaQuery, rankingQuery } from "../api/ranking"
import { PodioCategoria } from "../ui/podio-categoria"

export function RankingJuradoPage({ eventoId }: { eventoId: string }) {
  const ranking = useQuery(rankingQuery(supabaseNavegador(), eventoId))
  const ordenes = useQuery(ordenDeSalidaQuery(supabaseNavegador(), eventoId)).data
  return (
    <div className="grid gap-6">
      <CabeceraSticky
        ancho="max-w-5xl"
        titulo="Ranking"
        volver={{ href: rutasEvaluacion.evento(eventoId), etiqueta: "Volver al evento" }}
        detalle={<p className="text-muted-foreground">Resultado por categoría. El veredicto es inapelable.</p>}
      />
      <div className="mx-auto grid w-full max-w-5xl gap-6">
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
    </div>
  )
}
