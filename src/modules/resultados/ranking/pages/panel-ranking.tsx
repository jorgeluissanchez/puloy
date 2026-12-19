"use client"

import { useQuery } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { EstadoVacio } from "@/shared/components/estado-vacio"
import { juradosDelEventoQuery, ordenDeSalidaQuery, rankingQuery } from "../api/ranking"
import { PodioCategoria } from "../ui/podio-categoria"

/** Pestaña Ranking del admin: siempre visible, publicado o no. */
export function PanelRanking({ eventoId }: { eventoId: string }) {
  const ranking = useQuery(rankingQuery(supabaseNavegador(), eventoId))
  const ordenes = useQuery(ordenDeSalidaQuery(supabaseNavegador(), eventoId)).data
  const totalJurados = useQuery(juradosDelEventoQuery(supabaseNavegador(), eventoId)).data
  if (ranking.isPending) return <Cargando />
  if (ranking.isError) return <ErrorDeCarga />
  if (ranking.data.length === 0)
    return <EstadoVacio titulo="Aún no suena ninguna orquesta" texto="Aún no hay agrupaciones en competencia." />
  return (
    <section aria-label="Ranking por categoría" className="grid gap-4">
      <p className="text-base">
        Promedio de las calificaciones vigentes de ambas noches. Las descalificadas no participan.
      </p>
      <div className="grid gap-8 md:block md:columns-2 md:gap-8 min-[1900px]:columns-3">
        {ranking.data.map((c) => (
          <PodioCategoria key={c.id} categoria={c} conJurados totalJurados={totalJurados} ordenes={ordenes} />
        ))}
      </div>
    </section>
  )
}
