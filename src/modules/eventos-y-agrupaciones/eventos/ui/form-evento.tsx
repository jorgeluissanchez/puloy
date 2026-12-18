"use client"

import { useState } from "react"
import { mensajeDeError } from "@/platform/supabase"
import { useFormulario } from "@/shared/forms"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { esquemaEvento, eventoVacio, type EventoValido, type ValoresEvento } from "../model/evento"

interface Props {
  inicial?: ValoresEvento
  textoGuardar?: string
  onGuardar: (evento: EventoValido) => Promise<unknown>
}

export function FormEvento({ inicial = eventoVacio, textoGuardar = "Crear evento", onGuardar }: Props) {
  const [error, setError] = useState<string | null>(null)
  const formulario = useFormulario({
    defaultValues: inicial,
    validators: { onSubmit: esquemaEvento },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        await onGuardar(esquemaEvento.parse(value))
      } catch (causa) {
        setError(mensajeDeError(causa))
      }
    },
  })

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(evento) => {
        evento.preventDefault()
        void formulario.handleSubmit()
      }}
    >
      <formulario.AppField name="nombre">{(c) => <c.CampoTexto etiqueta="Nombre" />}</formulario.AppField>
      <div className="grid gap-4 sm:grid-cols-2">
        <formulario.AppField name="inicio">{(c) => <c.CampoTexto etiqueta="Inicio" tipo="date" />}</formulario.AppField>
        <formulario.AppField name="fin">{(c) => <c.CampoTexto etiqueta="Fin" tipo="date" />}</formulario.AppField>
      </div>
      <formulario.AppField name="lugar">{(c) => <c.CampoTexto etiqueta="Lugar" />}</formulario.AppField>
      <formulario.AppField name="descripcion">
        {(c) => <c.CampoAreaTexto etiqueta="Descripción (opcional)" />}
      </formulario.AppField>
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <formulario.AppForm>
        <formulario.BotonGuardar texto={textoGuardar} />
      </formulario.AppForm>
    </form>
  )
}
