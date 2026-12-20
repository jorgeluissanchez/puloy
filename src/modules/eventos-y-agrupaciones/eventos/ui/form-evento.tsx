"use client"

import { useState } from "react"
import { z } from "zod"
import { mensajeDeError } from "@/platform/supabase"
import { useFormulario } from "@/shared/forms"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { DESCRIPCION_MAXIMA, esquemaEvento, eventoVacio, type EventoValido, type ValoresEvento } from "../model/evento"
import { cambioDeImagen, type ImagenFormulario } from "../model/imagen-evento"
import { CampoImagenEvento } from "./campo-imagen-evento"

const esquemaFormulario = z.object({ imagen: z.custom<ImagenFormulario>() }).and(esquemaEvento)

interface Props {
  inicial?: ValoresEvento
  /** URL firmada de la imagen guardada; sin ella, el campo empieza vacío. */
  imagenInicial?: string | null
  textoGuardar?: string
  onGuardar: (evento: EventoValido, imagen: ReturnType<typeof cambioDeImagen>) => Promise<unknown>
}

export function FormEvento({
  inicial = eventoVacio,
  imagenInicial = null,
  textoGuardar = "Crear evento",
  onGuardar,
}: Props) {
  const [error, setError] = useState<string | null>(null)
  const [imagenDeInicio] = useState<ImagenFormulario>(() => (imagenInicial ? { url: imagenInicial } : null))
  const formulario = useFormulario({
    defaultValues: { ...inicial, imagen: imagenDeInicio },
    validators: { onSubmit: esquemaFormulario },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        const { imagen, ...datos } = value
        await onGuardar(esquemaEvento.parse(datos), cambioDeImagen(imagenDeInicio, imagen))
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
      onSubmit={(evento) => {
        evento.preventDefault()
        void formulario.handleSubmit().catch(() => undefined)
      }}
    >
      <formulario.AppField name="nombre">
        {(c) => <c.CampoTexto etiqueta="Nombre" placeholder="Ej.: Noche de Orquestas 2027" />}
      </formulario.AppField>
      <div className="grid gap-4 sm:grid-cols-2">
        <formulario.AppField name="inicio">
          {(c) => <c.SelectorFecha etiqueta="Inicio" finEn="fin" />}
        </formulario.AppField>
        <formulario.AppField name="fin">
          {(c) => <c.SelectorFecha etiqueta="Fin" inicioEn="inicio" />}
        </formulario.AppField>
      </div>
      <formulario.AppField name="lugar">
        {(c) => <c.CampoTexto etiqueta="Lugar" placeholder="Ej.: Estadio Romelio Martínez, Barranquilla" />}
      </formulario.AppField>
      <formulario.AppField name="descripcion">
        {(c) => (
          <c.CampoAreaTexto
            etiqueta="Descripción (opcional)"
            placeholder="Qué se vive esa noche, en pocas palabras"
            maximo={DESCRIPCION_MAXIMA}
          />
        )}
      </formulario.AppField>
      <formulario.AppField name="imagen">{() => <CampoImagenEvento />}</formulario.AppField>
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
