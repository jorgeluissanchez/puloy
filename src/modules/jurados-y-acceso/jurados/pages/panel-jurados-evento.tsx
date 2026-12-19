"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { Confirmar } from "@/shared/components/confirmar"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import {
  avanceJuradosQuery,
  juradosDelEventoQuery,
  juradosQuery,
  useAsignarJurado,
  useQuitarJurado,
} from "../api/jurados"
import { avisoComposicion, juradosSinAsignar } from "../model/asignacion"
import { collarDeJurado } from "../model/collar-jurado"
import type { Jurado } from "../model/jurado"
import { AsignarJurado } from "../ui/asignar-jurado"
import { GafeteJurado } from "../ui/gafete-jurado"

export function PanelJuradosEvento({ eventoId }: { eventoId: string }) {
  const todos = useQuery(juradosQuery(supabaseNavegador()))
  const asignados = useQuery(juradosDelEventoQuery(supabaseNavegador(), eventoId))
  const avance = useQuery(avanceJuradosQuery(supabaseNavegador(), eventoId))
  const asignar = useAsignarJurado(eventoId)
  const quitar = useQuitarJurado(eventoId)
  const [porQuitar, setPorQuitar] = useState<Jurado | null>(null)

  if (todos.isPending || asignados.isPending || avance.isPending) return <Cargando />
  if (todos.isError || asignados.isError || avance.isError) return <ErrorDeCarga />
  const aviso = avisoComposicion(asignados.data.length)

  return (
    <section aria-label="Jurados del evento" className="grid gap-4">
      {aviso ? (
        <Alert>
          <AlertDescription>{aviso}</AlertDescription>
        </Alert>
      ) : null}
      {asignados.data.length === 0 ? (
        <p className="text-muted-foreground">Aún no hay jurados asignados a este evento.</p>
      ) : null}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 min-[1800px]:grid-cols-4">
        {asignados.data.map((j) => (
          <li key={j.id}>
            <GafeteJurado jurado={j} collar={collarDeJurado(j.id, avance.data)} onQuitar={() => setPorQuitar(j)} />
          </li>
        ))}
        <li>
          <AsignarJurado
            disponibles={juradosSinAsignar(todos.data, asignados.data)}
            onAsignar={async (id) => {
              try {
                await asignar.mutateAsync(id)
                toast.success("Jurado asignado")
              } catch (causa) {
                toast.error(mensajeDeError(causa))
              }
            }}
          />
        </li>
      </ul>
      <Confirmar
        abierto={porQuitar !== null}
        titulo={`¿Quitar a ${porQuitar?.nombre ?? ""} del evento?`}
        descripcion="Solo se puede quitar a un jurado que aún no ha calificado en este evento."
        confirmar="Quitar"
        onCancelar={() => setPorQuitar(null)}
        onConfirmar={async () => {
          if (!porQuitar) return
          try {
            await quitar.mutateAsync(porQuitar.id)
            toast.success("Jurado quitado del evento")
          } catch (causa) {
            toast.error(mensajeDeError(causa))
          }
          setPorQuitar(null)
        }}
      />
    </section>
  )
}
