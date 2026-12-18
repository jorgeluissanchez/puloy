"use client"

import { useState } from "react"
import { useFormulario } from "@/shared/forms"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { credencialesSchema, ERROR_CREDENCIALES, type Credenciales } from "../model/credenciales"

export function FormLogin({ onEntrar }: { onEntrar: (credenciales: Credenciales) => Promise<unknown> }) {
  const [error, setError] = useState<string | null>(null)
  const formulario = useFormulario({
    defaultValues: { usuario: "", contrasena: "" },
    validators: { onSubmit: credencialesSchema },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        await onEntrar(credencialesSchema.parse(value))
      } catch {
        setError(ERROR_CREDENCIALES)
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
      <formulario.AppField name="usuario">{(campo) => <campo.CampoTexto etiqueta="Usuario" />}</formulario.AppField>
      <formulario.AppField name="contrasena">
        {(campo) => <campo.CampoTexto etiqueta="Contraseña" tipo="password" />}
      </formulario.AppField>
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <formulario.AppForm>
        <formulario.BotonGuardar texto="Entrar" siempreActivo />
      </formulario.AppForm>
    </form>
  )
}
