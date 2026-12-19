"use client"

import Link from "next/link"
import { useState } from "react"
import { mensajeDeError, tipoDeError, type TipoDeError } from "@/platform/supabase"
import { useFormulario } from "@/shared/forms"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { BotonSello } from "@/shared/components/boton-sello"
import { Button } from "@/shared/ui/button"
import { borrarBorrador, guardarBorrador, leerBorrador, type Almacen } from "../model/borrador"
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
  /** Con id, las notas se guardan en este equipo mientras se escriben y se recuperan al volver. */
  grupoId?: string
}

const almacen = (): Almacen | undefined => (typeof window === "undefined" ? undefined : window.localStorage)

export function FormCalificacion({ criterios, onEnviar, grupoId }: Props) {
  const [porConfirmar, setPorConfirmar] = useState<CalificacionValida | null>(null)
  const [fallo, setFallo] = useState<{ tipo: TipoDeError; mensaje: string; valores: CalificacionValida } | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [anuncio, setAnuncio] = useState("")
  const iniciales = valoresIniciales(criterios)
  const formulario = useFormulario({
    defaultValues: grupoId ? leerBorrador(almacen(), grupoId, iniciales) : iniciales,
    validators: { onSubmit: crearEsquemaCalificacion(criterios) },
    listeners: {
      onChange: ({ formApi }) => {
        if (grupoId) guardarBorrador(almacen(), grupoId, formApi.state.values)
      },
    },
    onSubmit: ({ value }) => setPorConfirmar(aCalificacionValida(value)),
  })

  async function enviar(valores: CalificacionValida) {
    setPorConfirmar(null)
    setFallo(null)
    setEnviando(true)
    setAnuncio("Enviando la calificación…")
    try {
      await onEnviar(valores)
      if (grupoId) borrarBorrador(almacen(), grupoId)
      setAnuncio("Calificación enviada.")
    } catch (causa) {
      const mensaje = mensajeDeError(causa)
      setFallo({ tipo: tipoDeError(causa), mensaje, valores })
      setAnuncio(`No se envió la calificación. ${mensaje}`)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form
      noValidate
      aria-busy={enviando}
      className="grid gap-4"
      onSubmit={(evento) => {
        evento.preventDefault()
        void formulario.handleSubmit()
      }}
    >
      <output className="sr-only" aria-live="polite">
        {anuncio}
      </output>
      {criterios.map((criterio, i) => (
        <formulario.AppField key={criterio.id} name={`notas.${criterio.id}`}>
          {() => <SelectorNota criterio={criterio} numero={i + 1} />}
        </formulario.AppField>
      ))}

      <div className="bg-card grid gap-3 rounded-2xl border p-4">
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

      <div className="sticky bottom-0 z-20 -mx-4 grid gap-2 border-t bg-white/95 px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-16px_rgb(16_35_53/0.35)] backdrop-blur md:mx-0 md:rounded-2xl md:border md:pt-3">
        {fallo ? (
          <Alert variant="destructive">
            <AlertTitle>No se envió la calificación</AlertTitle>
            <AlertDescription className="grid gap-2">
              <span>{fallo.mensaje}</span>
              {fallo.tipo === "red" || fallo.tipo === "desconocido" ? (
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-fit"
                  disabled={enviando}
                  onClick={() => void enviar(fallo.valores)}
                >
                  Reintentar
                </Button>
              ) : null}
              {fallo.tipo === "sesion" ? (
                <Button variant="outline" className="h-11 w-fit" render={<Link href="/login" />}>
                  Volver a entrar
                </Button>
              ) : null}
            </AlertDescription>
          </Alert>
        ) : null}
        <formulario.Subscribe selector={(estado) => estado.values.notas}>
          {(notas) => (
            <div className="grid gap-2 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <TotalEnVivo
                total={calcularPuntaje(criterios, notas)}
                calificados={Object.values(notas).filter((n) => n !== null && n !== undefined).length}
                criterios={criterios.length}
              />
              <BotonSello type="submit" compacto cargando={enviando} textoCargando="Enviando…">
                Revisar y enviar
              </BotonSello>
            </div>
          )}
        </formulario.Subscribe>
      </div>

      <ConfirmarEnvio
        abierto={porConfirmar !== null}
        total={porConfirmar ? calcularPuntaje(criterios, porConfirmar.notas) : 0}
        penalizada={porConfirmar?.penalizada ?? false}
        notas={criterios.map((c) => ({ nombre: c.nombre, nota: porConfirmar?.notas[c.id] ?? null }))}
        onConfirmar={() => {
          if (porConfirmar) void enviar(porConfirmar)
        }}
        onCancelar={() => setPorConfirmar(null)}
      />
    </form>
  )
}
