"use client"

import { useState } from "react"
import { mensajeDeError } from "@/platform/supabase"
import { useFormulario, type Opcion } from "@/shared/forms"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { ayudaIntegrantes, esquemaAgrupacion, type AgrupacionValida, type ValoresAgrupacion } from "../model/agrupacion"

interface Props {
  inicial: ValoresAgrupacion
  categorias: readonly Opcion[]
  noches: readonly Opcion[]
  categoriaFija?: boolean
  onGuardar: (valores: AgrupacionValida) => Promise<unknown>
}

export function FormAgrupacion({ inicial, categorias, noches, categoriaFija = false, onGuardar }: Props) {
  const [error, setError] = useState<string | null>(null)
  const formulario = useFormulario({
    defaultValues: inicial,
    validators: { onSubmit: esquemaAgrupacion },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        await onGuardar(esquemaAgrupacion.parse(value))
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
      <formulario.AppField name="categoriaId">
        {(c) => (
          <c.CampoSeleccion
            etiqueta="Categoría"
            opciones={categoriaFija ? categorias.filter((o) => o.valor === inicial.categoriaId) : categorias}
            descripcion={categoriaFija ? "Fija: la agrupación ya tiene calificaciones." : undefined}
          />
        )}
      </formulario.AppField>
      <div className="grid gap-4 sm:grid-cols-2">
        <formulario.AppField name="noche">
          {(c) => <c.CampoSeleccion etiqueta="Noche de presentación" opciones={noches} />}
        </formulario.AppField>
        <formulario.AppField name="orden">{(c) => <c.CampoNumero etiqueta="Orden de salida" />}</formulario.AppField>
      </div>
      <formulario.Subscribe selector={(s) => s.values.integrantes}>
        {(integrantes) => (
          <formulario.AppField name="integrantes">
            {(c) => <c.CampoNumero etiqueta="Integrantes (opcional)" descripcion={ayudaIntegrantes(integrantes)} />}
          </formulario.AppField>
        )}
      </formulario.Subscribe>
      <fieldset className="grid gap-4 rounded-2xl border p-4">
        <legend className="px-1 font-semibold">Representante (opcional, solo lo ve la administración)</legend>
        <formulario.AppField name="representanteNombre">
          {(c) => <c.CampoTexto etiqueta="Nombre del representante" />}
        </formulario.AppField>
        <div className="grid gap-4 sm:grid-cols-2">
          <formulario.AppField name="representanteCorreo">
            {(c) => <c.CampoTexto etiqueta="Correo" tipo="email" />}
          </formulario.AppField>
          <formulario.AppField name="representanteTelefono">
            {(c) => <c.CampoTexto etiqueta="Teléfono" tipo="tel" />}
          </formulario.AppField>
        </div>
      </fieldset>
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
