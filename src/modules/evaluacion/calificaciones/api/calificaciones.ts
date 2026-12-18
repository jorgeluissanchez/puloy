import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query"
import { supabaseNavegador, type ClienteSupabase } from "@/platform/supabase"
import { RAIZ_EVALUACION } from "../../shared/api/keys"
import { ordenarCalificaciones } from "../model/calificacion-admin"
import {
  calificacionAdminFilaSchema,
  criterioFilaSchema,
  grupoFilaSchema,
  SELECT_CALIFICACION_ADMIN,
  SELECT_GRUPO,
  type ArgumentosAnular,
} from "./dto"
import { aCalificacionAdmin } from "./mapper"

export const calificacionesKeys = {
  delEvento: (eventoId: string) => [...RAIZ_EVALUACION, "admin", "calificaciones", eventoId] as const,
}

/** Todas las calificaciones del evento (vigentes y anuladas). Solo el admin las ve todas (RLS). */
export const calificacionesEventoQuery = (cliente: ClienteSupabase, eventoId: string) =>
  queryOptions({
    queryKey: calificacionesKeys.delEvento(eventoId),
    queryFn: async () => {
      const [grupos, criterios] = await Promise.all([
        cliente.from("groups").select(SELECT_GRUPO).eq("event_id", eventoId),
        cliente.from("criteria").select("id,name,weight,sort_order"),
      ])
      if (grupos.error) throw grupos.error
      if (criterios.error) throw criterios.error
      const porId = new Map(
        grupoFilaSchema
          .array()
          .parse(grupos.data)
          .map((g) => [g.id, g]),
      )
      if (porId.size === 0) return []
      const { data, error } = await cliente
        .from("scores")
        .select(SELECT_CALIFICACION_ADMIN)
        .in("group_id", [...porId.keys()])
      if (error) throw error
      const listaCriterios = criterioFilaSchema.array().parse(criterios.data)
      return ordenarCalificaciones(
        calificacionAdminFilaSchema
          .array()
          .parse(data)
          .flatMap((fila) => {
            const grupo = porId.get(fila.group_id)
            return grupo ? [aCalificacionAdmin(fila, grupo, listaCriterios)] : []
          }),
      )
    },
  })

export function useAnularCalificacion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, motivo }: { id: string; motivo: string }) => {
      const args: ArgumentosAnular = { p_score_id: id, p_reason: motivo }
      const { error } = await supabaseNavegador().rpc("annul_score", args)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RAIZ_EVALUACION }),
  })
}
