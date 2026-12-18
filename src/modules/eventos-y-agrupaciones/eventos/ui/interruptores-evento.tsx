"use client"

import { useState } from "react"
import { Confirmar } from "@/shared/components/confirmar"
import { Field, FieldDescription, FieldLabel } from "@/shared/ui/field"
import { Switch } from "@/shared/ui/switch"
import { textoInterruptor, type Interruptor } from "../model/evento"

interface Props {
  calificacionHabilitada: boolean
  rankingPublicado: boolean
  onCambiar: (interruptor: Interruptor, valor: boolean) => Promise<unknown>
}

/** Los dos interruptores del evento; cada cambio pide confirmación. */
export function InterruptoresEvento({ calificacionHabilitada, rankingPublicado, onCambiar }: Props) {
  const [pendiente, setPendiente] = useState<{ interruptor: Interruptor; valor: boolean } | null>(null)
  const texto = pendiente ? textoInterruptor(pendiente.interruptor, pendiente.valor) : null

  const fila = (interruptor: Interruptor, etiqueta: string, ayuda: string, valor: boolean) => (
    <Field orientation="horizontal" className="bg-card rounded-2xl border p-4">
      <Switch
        id={`interruptor-${interruptor}`}
        checked={valor}
        onCheckedChange={(nuevo) => setPendiente({ interruptor, valor: nuevo })}
      />
      <div className="grid gap-1">
        <FieldLabel htmlFor={`interruptor-${interruptor}`}>{etiqueta}</FieldLabel>
        <FieldDescription>{ayuda}</FieldDescription>
      </div>
    </Field>
  )

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fila(
        "calificacion",
        "Calificación habilitada",
        "Los jurados pueden enviar calificaciones.",
        calificacionHabilitada,
      )}
      {fila("ranking", "Ranking publicado", "Los jurados ven el ranking por categoría.", rankingPublicado)}
      <Confirmar
        abierto={pendiente !== null}
        titulo={texto?.titulo ?? ""}
        descripcion={texto?.descripcion ?? ""}
        confirmar={texto?.confirmar ?? "Confirmar"}
        onCancelar={() => setPendiente(null)}
        onConfirmar={async () => {
          if (pendiente) await onCambiar(pendiente.interruptor, pendiente.valor)
          setPendiente(null)
        }}
      />
    </div>
  )
}
