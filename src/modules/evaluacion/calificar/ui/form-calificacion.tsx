"use client"

import { useState } from "react"
import { mensajeDeError } from "@/platform/supabase"
import { useFormulario } from "@/shared/forms"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { Button } from "@/shared/ui/button"
import {
  aCalificacionValida,
  crearEsquemaCalificacion,
  ejemplosDeMotivo,
  valoresIniciales,
  type CalificacionValida,
} from "../model/calificacion"
import { calcularPuntaje, notasCompletas, type Criterio } from "../model/puntaje"
import { ConfirmarEnvio } from "./confirmar-envio"
import { SelectorNota } from "./selector-nota"
import { TotalEnVivo } from "./total-en-vivo"

interface Props {
  criterios: readonly Criterio[]
  onEnviar: (valores: CalificacionValida) => Promise<unknown>
}

export function FormCalificacion({ criterios, onEnviar }: Props) {
  const [porConfirmar, setPorConfirmar] = useState<CalificacionValida | null>(null)
  const [error, setError] = useState<string | null>(null)
  const formulario = useFormulario({
    defaultValues: valoresIniciales(criterios),
    validators: { onSubmit: crearEsquemaCalificacion(criterios) },
    onSubmit: ({ value }) => setPorConfirmar(aCalificacionValida(value)),
  })

  async function confirmar() {
    if (!porConfirmar) return
    setError(null)
    try {
      await onEnviar(porConfirmar)
    } catch (causa) {
      setError(mensajeDeError(causa))
    } finally {
      setPorConfirmar(null)
    }
  }

  return (
    <form
      noValidate
      className="grid gap-6"
      onSubmit={(evento) => {
        evento.preventDefault()
        void formulario.handleSubmit()
      }}
    >
      {criterios.map((criterio) => (
        <formulario.AppField key={criterio.id} name={`notas.${criterio.id}`}>
          {() => <SelectorNota criterio={criterio} />}
        </formulario.AppField>
      ))}

      <formulario.AppField name="penalizada">
        {(campo) => (
          <campo.CampoInterruptor
            etiqueta="Penalizar"
            descripcion="La penalización se informa; no descuenta puntaje."
          />
        )}
      </formulario.AppField>
      <formulario.Subscribe selector={(estado) => estado.values.penalizada}>
        {(penalizada) =>
          penalizada ? (
            <formulario.AppField name="motivo">
              {(campo) => <campo.CampoAreaTexto etiqueta="Motivo de la penalización" placeholder={ejemplosDeMotivo} />}
            </formulario.AppField>
          ) : null
        }
      </formulario.Subscribe>

      <div className="bg-background/95 sticky bottom-0 grid gap-3 pt-2 pb-4 backdrop-blur">
        <formulario.Subscribe selector={(estado) => estado.values.notas}>
          {(notas) => (
            <TotalEnVivo total={calcularPuntaje(criterios, notas)} completo={notasCompletas(criterios, notas)} />
          )}
        </formulario.Subscribe>
        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <Button type="submit" size="lg" className="h-12 w-full text-base">
          Revisar y enviar
        </Button>
      </div>

      <ConfirmarEnvio
        abierto={porConfirmar !== null}
        total={porConfirmar ? calcularPuntaje(criterios, porConfirmar.notas) : 0}
        penalizada={porConfirmar?.penalizada ?? false}
        onConfirmar={confirmar}
        onCancelar={() => setPorConfirmar(null)}
      />
    </form>
  )
}
