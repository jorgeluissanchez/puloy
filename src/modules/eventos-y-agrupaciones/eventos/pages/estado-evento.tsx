"use client"

import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { useCambiarInterruptor } from "../api/mutations"
import { eventoQuery } from "../api/queries"
import { InterruptoresEvento } from "../ui/interruptores-evento"

const avisos = {
  calificacion: { si: "Calificación abierta: los jurados ya pueden enviar", no: "Calificación cerrada" },
  ranking: { si: "Ranking publicado: los jurados ya lo ven", no: "Ranking oculto para los jurados" },
} as const

/** Las dos llaves del evento: abrir la calificación y publicar el ranking. */
export function EstadoEvento({ eventoId }: { eventoId: string }) {
  const evento = useQuery(eventoQuery(supabaseNavegador(), eventoId))
  const interruptor = useCambiarInterruptor(eventoId)
  if (!evento.data) return null
  return (
    <InterruptoresEvento
      calificacionHabilitada={evento.data.calificacionHabilitada}
      rankingPublicado={evento.data.rankingPublicado}
      onCambiar={async (cual, valor) => {
        try {
          await interruptor.mutateAsync({ interruptor: cual, valor })
          toast.success(avisos[cual][valor ? "si" : "no"])
        } catch (causa) {
          toast.error(mensajeDeError(causa))
        }
      }}
    />
  )
}
