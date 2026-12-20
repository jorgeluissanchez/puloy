"use client"

import { useQuery } from "@tanstack/react-query"

import { Contador } from "@/shared/components/contador"
import { calificacionesEventoQuery } from "../api/calificaciones"

export function ContadorCalificaciones({ eventoId }: { eventoId: string }) {
  const consulta = useQuery(calificacionesEventoQuery(eventoId))
  return <Contador valor={consulta.data?.filter((c) => !c.anulacion).length} />
}
