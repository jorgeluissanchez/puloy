"use client"

import { UserMinus } from "lucide-react"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { Confirmar } from "@/shared/components/confirmar"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { Button } from "@/shared/ui/button"
import { juradosDelEventoQuery, juradosQuery, useAsignarJurado, useQuitarJurado } from "../api/jurados"
import { avisoComposicion, juradosSinAsignar } from "../model/asignacion"
import type { Jurado } from "../model/jurado"
import { AsignarJurado } from "../ui/asignar-jurado"
import { TablaJurados } from "../ui/tabla-jurados"

export function PanelJuradosEvento({ eventoId }: { eventoId: string }) {
  const todos = useQuery(juradosQuery(supabaseNavegador()))
  const asignados = useQuery(juradosDelEventoQuery(supabaseNavegador(), eventoId))
  const asignar = useAsignarJurado(eventoId)
  const quitar = useQuitarJurado(eventoId)
  const [porQuitar, setPorQuitar] = useState<Jurado | null>(null)

  if (todos.isPending || asignados.isPending) return <Cargando />
  if (todos.isError || asignados.isError) return <ErrorDeCarga />
  const aviso = avisoComposicion(asignados.data.length)

  return (
    <section aria-label="Jurados del evento" className="grid gap-4">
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
      {aviso ? (
        <Alert>
          <AlertDescription>{aviso}</AlertDescription>
        </Alert>
      ) : null}
      <TablaJurados
        jurados={asignados.data}
        vacio="Aún no hay jurados asignados a este evento."
        renderAcciones={(j) => (
          <Button variant="ghost" size="sm" onClick={() => setPorQuitar(j)} aria-label={`Quitar a ${j.nombre}`}>
            <UserMinus aria-hidden />
            Quitar
          </Button>
        )}
      />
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
