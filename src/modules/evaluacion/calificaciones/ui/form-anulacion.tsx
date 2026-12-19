"use client"

import { useFormulario } from "@/shared/forms"
import { esquemaAnulacion } from "../model/calificacion-admin"

export function FormAnulacion({ onAnular }: { onAnular: (motivo: string) => Promise<unknown> }) {
  const formulario = useFormulario({
    defaultValues: { motivo: "" },
    validators: { onSubmit: esquemaAnulacion },
    onSubmit: ({ value }) => onAnular(esquemaAnulacion.parse(value).motivo),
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
      <formulario.AppField name="motivo">
        {(c) => (
          <c.CampoAreaTexto etiqueta="Motivo de la anulación" placeholder="Ej.: calificó la agrupación equivocada." />
        )}
      </formulario.AppField>
      <p className="text-base">
        La calificación queda en el historial, deja de contar en el ranking y el jurado puede volver a calificar.
      </p>
      <formulario.AppForm>
        <formulario.BotonGuardar texto="Anular calificación" />
      </formulario.AppForm>
    </form>
  )
}
