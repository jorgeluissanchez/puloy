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
import { calcularPuntaje, type Criterio } from "../model/puntaje"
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
      className="grid gap-4"
      onSubmit={(evento) => {
        evento.preventDefault()
        void formulario.handleSubmit()
      }}
    >
      {criterios.map((criterio, i) => (
        <formulario.AppField key={criterio.id} name={`notas.${criterio.id}`}>
          {() => <SelectorNota criterio={criterio} numero={i + 1} />}
        </formulario.AppField>
      ))}

      <div className="bg-card grid gap-3 rounded-xl border p-4">
        <formulario.AppField name="penalizada">
          {(campo) => (
            <campo.CampoInterruptor
              etiqueta="Penalizar"
              descripcion="Márcalo si la agrupación incumplió el reglamento. Se informa a la administración; no descuenta puntaje."
            />
          )}
        </formulario.AppField>
        <formulario.Subscribe selector={(estado) => estado.values.penalizada}>
          {(penalizada) =>
            penalizada ? (
              <formulario.AppField name="motivo">
                {(campo) => (
                  <campo.CampoAreaTexto etiqueta="Motivo de la penalización" placeholder={ejemplosDeMotivo} />
                )}
              </formulario.AppField>
            ) : null
          }
        </formulario.Subscribe>
      </div>

      <div className="bg-card/95 sticky bottom-0 -mx-4 grid gap-3 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:mx-0 md:rounded-xl md:border">
        <formulario.Subscribe selector={(estado) => estado.values.notas}>
          {(notas) => (
            <div className="flex items-center justify-between gap-3">
              <TotalEnVivo
                total={calcularPuntaje(criterios, notas)}
                calificados={Object.values(notas).filter((n) => n !== null && n !== undefined).length}
                criterios={criterios.length}
              />
              <Button type="submit" size="lg" className="h-12 px-5 text-base">
                Revisar y enviar
              </Button>
            </div>
          )}
        </formulario.Subscribe>
        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      <ConfirmarEnvio
        abierto={porConfirmar !== null}
        total={porConfirmar ? calcularPuntaje(criterios, porConfirmar.notas) : 0}
        penalizada={porConfirmar?.penalizada ?? false}
        notas={criterios.map((c) => ({ nombre: c.nombre, nota: porConfirmar?.notas[c.id] ?? null }))}
        onConfirmar={confirmar}
        onCancelar={() => setPorConfirmar(null)}
      />
    </form>
  )
}
