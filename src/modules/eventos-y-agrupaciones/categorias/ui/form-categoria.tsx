"use client"

import { useState } from "react"
import { mensajeDeError } from "@/platform/supabase"
import { useFormulario } from "@/shared/forms"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { esquemaCategoria, type CategoriaValida, type ValoresCategoria } from "../model/categoria"

interface Props {
  inicial: ValoresCategoria
  onGuardar: (valores: CategoriaValida) => Promise<unknown>
}

export function FormCategoria({ inicial, onGuardar }: Props) {
  const [error, setError] = useState<string | null>(null)
  const formulario = useFormulario({
    defaultValues: inicial,
    validators: { onSubmit: esquemaCategoria },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        await onGuardar(esquemaCategoria.parse(value))
      } catch (causa) {
        setError(mensajeDeError(causa))
        throw causa
      }
    },
  })
  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        void formulario.handleSubmit().catch(() => undefined)
      }}
    >
      <formulario.AppField name="nombre">{(c) => <c.CampoTexto etiqueta="Nombre" />}</formulario.AppField>
      <formulario.AppField name="descripcion">
        {(c) => <c.CampoAreaTexto etiqueta="Descripción (opcional)" />}
      </formulario.AppField>
      <formulario.AppField name="orden">{(c) => <c.CampoNumero etiqueta="Orden" />}</formulario.AppField>
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <formulario.AppForm>
        <formulario.BotonGuardar />
      </formulario.AppForm>
    </form>
  )
}
