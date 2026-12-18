"use client"

import { useQuery } from "@tanstack/react-query"
import { rutasEvaluacion } from "@/modules/evaluacion"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando } from "@/shared/components/estado-carga"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { rankingQuery } from "../api/ranking"
import { TablaRanking } from "../ui/tabla-ranking"

export function RankingJuradoPage({ eventoId }: { eventoId: string }) {
  const ranking = useQuery(rankingQuery(supabaseNavegador(), eventoId))
  return (
    <div className="grid gap-6">
      <EncabezadoPagina
        titulo="Ranking"
        escena
        volver={{ href: rutasEvaluacion.evento(eventoId), texto: "Agrupaciones" }}
        descripcion="Resultado por categoría con las calificaciones de todo el jurado. El veredicto es inapelable."
      />
      {ranking.isPending ? <Cargando /> : null}
      {ranking.isError ? (
        <Alert>
          <AlertDescription>{mensajeDeError(ranking.error)}</AlertDescription>
        </Alert>
      ) : null}
      {ranking.data?.map((c) => (
        <TablaRanking key={c.id} categoria={c} conJurados={false} />
      ))}
    </div>
  )
}
