"use client"

import { useState } from "react"
import { useFormulario } from "@/shared/forms"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { esquemaJurado, type JuradoValido } from "../model/jurado"

/** `onGuardar` devuelve el mensaje de error, o `null` si salió bien. */
export function FormJurado({ onGuardar }: { onGuardar: (valores: JuradoValido) => Promise<string | null> }) {
  const [error, setError] = useState<string | null>(null)
  const formulario = useFormulario({
    defaultValues: { nombres: "", apellidos: "" },
    validators: { onSubmit: esquemaJurado },
    onSubmit: async ({ value }) => setError(await onGuardar(esquemaJurado.parse(value))),
  })
  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        void formulario.handleSubmit()
      }}
    >
      <formulario.AppField name="nombres">{(c) => <c.CampoTexto etiqueta="Nombres" />}</formulario.AppField>
      <formulario.AppField name="apellidos">
        {(c) => (
          <c.CampoTexto etiqueta="Apellidos" descripcion="El usuario se arma con la inicial y el primer apellido." />
        )}
      </formulario.AppField>
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <formulario.AppForm>
        <formulario.BotonGuardar texto="Crear cuenta" />
      </formulario.AppForm>
    </form>
  )
}
