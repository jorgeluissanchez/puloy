"use client"

import { useQuery } from "@tanstack/react-query"

import { Contador } from "@/shared/components/contador"
import { juradosDelEventoQuery } from "../api/jurados"

export function ContadorJurados({ eventoId }: { eventoId: string }) {
  return <Contador valor={useQuery(juradosDelEventoQuery(eventoId)).data?.length} />
}
