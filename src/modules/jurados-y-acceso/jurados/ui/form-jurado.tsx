"use client"

import { useState } from "react"
import { useFormulario } from "@/shared/forms"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { esquemaJurado, generarUsuario, type JuradoValido } from "../model/jurado"

/** `onGuardar` devuelve el mensaje de error, o `null` si salió bien. */
export function FormJurado({
  onGuardar,
  existentes = [],
}: {
  onGuardar: (valores: JuradoValido) => Promise<string | null>
  existentes?: readonly string[]
}) {
  const [error, setError] = useState<string | null>(null)
  const formulario = useFormulario({
    defaultValues: { nombres: "", apellidos: "" },
    validators: { onSubmit: esquemaJurado },
    onSubmit: async ({ value }) => {
      const fallo = await onGuardar(esquemaJurado.parse(value))
      setError(fallo)
      if (fallo) throw new Error(fallo)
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
      <formulario.AppField name="nombres">{(c) => <c.CampoTexto etiqueta="Nombres" />}</formulario.AppField>
      <formulario.AppField name="apellidos">
        {(c) => (
          <c.CampoTexto etiqueta="Apellidos" descripcion="El usuario se arma con la inicial y el primer apellido." />
        )}
      </formulario.AppField>
      <formulario.Subscribe selector={(e) => e.values}>
        {(v) =>
          v.nombres.trim() && v.apellidos.trim() ? (
            <p className="bg-muted rounded-lg px-3 py-2 text-sm">
              Su usuario será{" "}
              <strong className="font-mono">{generarUsuario(v.nombres, v.apellidos, existentes)}</strong>. En el
              siguiente paso verás la contraseña para entregársela.
            </p>
          ) : null
        }
      </formulario.Subscribe>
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
