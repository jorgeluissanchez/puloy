"use client"

import { useQuery } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { EstadoVacio } from "@/shared/components/estado-vacio"
import { juradosDelEventoQuery, rankingQuery } from "../api/ranking"
import { TablaRanking } from "../ui/tabla-ranking"

/** Pestaña Ranking del admin: siempre visible, publicado o no. */
export function PanelRanking({ eventoId }: { eventoId: string }) {
  const ranking = useQuery(rankingQuery(supabaseNavegador(), eventoId))
  const totalJurados = useQuery(juradosDelEventoQuery(supabaseNavegador(), eventoId)).data
  if (ranking.isPending) return <Cargando />
  if (ranking.isError) return <ErrorDeCarga />
  if (ranking.data.length === 0)
    return <EstadoVacio titulo="Aún no suena ninguna orquesta" texto="Aún no hay agrupaciones en competencia." />
  return (
    <section aria-label="Ranking por categoría" className="grid gap-4">
      <p className="text-muted-foreground text-sm">
        Promedio de las calificaciones vigentes de ambas noches. Las descalificadas no participan.
      </p>
      {ranking.data.map((c) => (
        <TablaRanking key={c.id} categoria={c} conJurados totalJurados={totalJurados} />
      ))}
    </section>
  )
}
