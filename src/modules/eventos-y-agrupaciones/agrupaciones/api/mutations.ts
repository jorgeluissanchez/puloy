import { useMutation, useQueryClient } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { RAIZ_EVENTOS } from "../../shared/api/keys"
import type { AgrupacionValida } from "../model/agrupacion"
import { aEscrituraContacto, aEscrituraGrupo } from "./mapper"

function useInvalidar() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: RAIZ_EVENTOS })
}

export function useGuardarAgrupacion(eventoId: string) {
  const invalidar = useInvalidar()
  return useMutation({
    mutationFn: async ({
      id,
      valores,
      conContacto = true,
    }: {
      id?: string
      valores: AgrupacionValida
      conContacto?: boolean
    }) => {
      const cliente = supabaseNavegador()
      let grupoId = id
      if (id) {
        const { error } = await cliente.from("groups").update(aEscrituraGrupo(valores)).eq("id", id)
        if (error) throw error
      } else {
        const { data, error } = await cliente
          .from("groups")
          .insert({ ...aEscrituraGrupo(valores), event_id: eventoId })
          .select("id")
          .single()
        if (error) throw error
        grupoId = data.id
      }
      if (!conContacto) return grupoId
      const contacto = aEscrituraContacto(grupoId ?? "", valores)
      const { error } = contacto
        ? await cliente.from("group_contacts").upsert(contacto, { onConflict: "group_id" })
        : await cliente
            .from("group_contacts")
            .delete()
            .eq("group_id", grupoId ?? "")
      if (error) throw error
      return grupoId
    },
    onSuccess: invalidar,
  })
}

export function useBorrarAgrupacion() {
  const invalidar = useInvalidar()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabaseNavegador().from("groups").delete().eq("id", id)
      if (error) throw error
    },
    onSuccess: invalidar,
  })
}

/** Descalificar guarda fecha y motivo juntos (check de la base); revertir los limpia juntos. */
export function useDescalificacion(grupoId: string) {
  const invalidar = useInvalidar()
  return useMutation({
    mutationFn: async (motivo: string | null) => {
      const cambios = motivo
        ? { disqualified_at: new Date().toISOString(), disqualification_reason: motivo }
        : { disqualified_at: null, disqualification_reason: null }
      const { error } = await supabaseNavegador().from("groups").update(cambios).eq("id", grupoId)
      if (error) throw error
    },
    onSuccess: invalidar,
  })
}
