"use client"

import { useQuery } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { Contador } from "@/shared/components/contador"
import { calificacionesEventoQuery } from "../api/calificaciones"

export function ContadorCalificaciones({ eventoId }: { eventoId: string }) {
  const consulta = useQuery(calificacionesEventoQuery(supabaseNavegador(), eventoId))
  return <Contador valor={consulta.data?.filter((c) => !c.anulacion).length} />
}
