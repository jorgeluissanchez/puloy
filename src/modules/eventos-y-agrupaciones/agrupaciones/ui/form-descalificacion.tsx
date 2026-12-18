"use client"

import { useFormulario } from "@/shared/forms"
import { esquemaDescalificacion } from "../model/agrupacion"

export function FormDescalificacion({ onDescalificar }: { onDescalificar: (motivo: string) => Promise<unknown> }) {
  const formulario = useFormulario({
    defaultValues: { motivo: "" },
    validators: { onSubmit: esquemaDescalificacion },
    onSubmit: ({ value }) => onDescalificar(esquemaDescalificacion.parse(value).motivo),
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
      <formulario.AppField name="motivo">
        {(c) => (
          <c.CampoAreaTexto
            etiqueta="Motivo de la descalificación"
            placeholder="Ej.: excedió los 15 minutos de presentación."
          />
        )}
      </formulario.AppField>
      <p className="text-muted-foreground text-sm">
        La agrupación sale del ranking y aparece al final del reporte con este motivo.
      </p>
      <formulario.AppForm>
        <formulario.BotonGuardar texto="Descalificar" />
      </formulario.AppForm>
    </form>
  )
}
