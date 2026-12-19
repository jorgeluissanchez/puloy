"use client"

import { useQuery } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { Contador } from "@/shared/components/contador"
import { agrupacionesQuery } from "../api/queries"

export function ContadorAgrupaciones({ eventoId }: { eventoId: string }) {
  return <Contador valor={useQuery(agrupacionesQuery(supabaseNavegador(), eventoId)).data?.length} />
}
