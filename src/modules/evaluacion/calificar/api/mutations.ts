import { useMutation, useQueryClient } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import type { CalificacionValida } from "../model/calificacion"
import { RAIZ_EVALUACION } from "../../shared/api/keys"
import { aArgumentosEnviar } from "./mapper"

/** Lo enviado no se edita: solo se crea. La base valida todo de nuevo. */
export function useEnviarCalificacion(grupoId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (valores: CalificacionValida) => {
      const { data, error } = await supabaseNavegador().rpc("submit_score", aArgumentosEnviar(grupoId, valores))
      if (error) throw error
      return data
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: RAIZ_EVALUACION }),
  })
}
