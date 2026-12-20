import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, seg } from "@/platform/api"
import type { CalificacionValida } from "../model/calificacion"
import { RAIZ_EVALUACION } from "../../shared/api/keys"

/** Lo enviado no se edita: solo se crea. La base valida todo de nuevo. */
export function useEnviarCalificacion(grupoId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (valores: CalificacionValida) =>
      (await api.post<{ id: string }>(`/api/calificar/${seg(grupoId)}/calificaciones`, valores)).id,
    onSettled: () => queryClient.invalidateQueries({ queryKey: RAIZ_EVALUACION }),
  })
}
