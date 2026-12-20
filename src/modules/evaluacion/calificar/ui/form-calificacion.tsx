"use client"

import { BotonContorno, EnlaceContorno } from "@/shared/components/boton-contorno"
import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { MarcoTinta } from "@/shared/components/marco-tinta"
import { mensajeDeError, tipoDeError, type TipoDeError } from "@/platform/supabase"
import { aMensajes, useFormulario } from "@/shared/forms"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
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
import { FilaRevision } from "./fila-revision"
import { IndicadorPasos } from "./indicador-pasos"
import { PieCalificar } from "./pie-calificar"
import { AvisoPendiente } from "./aviso-pendiente"

interface Props {
  criterios: readonly Criterio[]
  onEnviar: (valores: CalificacionValida) => Promise<unknown>
  /** Con id, las notas se guardan en este equipo mientras se escriben y se recuperan al volver. */
  grupoId?: string
  /** Avisa si hay notas puestas que aún no se enviaron. */
  onPendiente?: (pendiente: boolean) => void
}

const PAUSA_SELLO_MS = 400

/** Paso actual en `?paso=n` (1 = primer criterio; n + 1 = revisar): sobrevive a recargas sin re-renderizar la ruta. */
function usePaso(totalPasos: number) {
  const parametros = useSearchParams()
  const [paso, setPaso] = useState(() => {
    const leido = Number(parametros?.get("paso"))
    return Number.isInteger(leido) && leido >= 1 && leido <= totalPasos ? leido - 1 : 0
  })
  const ir = (destino: number) => {
    const acotado = Math.max(0, Math.min(totalPasos - 1, destino))
    setPaso(acotado)
    const url = new URL(window.location.href)
    url.searchParams.set("paso", String(acotado + 1))
    window.history.replaceState(window.history.state, "", url)
  }
  return [paso, ir] as const
}

const almacen = (): Almacen | undefined => (typeof window === "undefined" ? undefined : window.localStorage)

export function FormCalificacion({ criterios, onEnviar, grupoId, onPendiente }: Props) {
  const n = criterios.length
  const [paso, ir] = usePaso(n + 1)
  const enRevision = paso === n
  const faltantes = (notas: Record<string, number | null | undefined>) =>
    criterios.filter((c) => notas[c.id] === null || notas[c.id] === undefined).length
  const temporizador = useRef<number | undefined>(undefined)
  const avanzarTrasSello = () => {
    window.clearTimeout(temporizador.current)
    const desde = paso
    temporizador.current = window.setTimeout(() => ir(desde + 1), PAUSA_SELLO_MS)
  }
  useEffect(() => () => window.clearTimeout(temporizador.current), [])
  const [porConfirmar, setPorConfirmar] = useState<CalificacionValida | null>(null)
  const [fallo, setFallo] = useState<{
    tipo: TipoDeError
    mensaje: string
    valores: CalificacionValida
  } | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [anuncio, setAnuncio] = useState("")
  const [enviada, setEnviada] = useState(false)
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
      setEnviada(true)
      setAnuncio("Calificación enviada.")
    } catch (causa) {
      const mensaje = mensajeDeError(causa)
      setFallo({ tipo: tipoDeError(causa), mensaje, valores })
      setAnuncio(`No se envió la calificación. ${mensaje}`)
    } finally {
      setEnviando(false)
    }
  }

  useEffect(() => {
    if (enRevision) return
    const alPulsar = (evento: KeyboardEvent) => {
      const destino = evento.target as HTMLElement
      if (destino.closest("textarea, input:not([type=radio]), [role=dialog], [role=alertdialog]")) return
      const criterio = criterios[paso]
      if (!criterio) return
      if (/^[0-9]$/.test(evento.key)) {
        formulario.setFieldValue(`notas.${criterio.id}`, Number(evento.key))
        avanzarTrasSello()
      } else if ((evento.key === "Enter" && !destino.closest("button, a")) || evento.key === "ArrowRight") {
        if (evento.key === "ArrowRight" && destino.matches("input[type=radio]")) return
        evento.preventDefault()
        ir(paso + 1)
      }
    }
    window.addEventListener("keydown", alPulsar)
    return () => window.removeEventListener("keydown", alPulsar)
  })

  return (
    <form
      noValidate
      aria-busy={enviando}
      className="grid gap-4 pb-[calc(9.5rem+env(safe-area-inset-bottom))] md:pb-28"
      onSubmit={(evento) => {
        evento.preventDefault()
        ir(n)
        if (faltantes(formulario.state.values.notas) > 0) return
        void formulario.handleSubmit()
      }}
    >
      <formulario.Subscribe
        selector={(estado) =>
          !enviada && Object.values(estado.values.notas).some((nota) => nota !== null && nota !== undefined)
        }
      >
        {(pendiente) => <AvisoPendiente pendiente={pendiente} onPendiente={onPendiente} />}
      </formulario.Subscribe>
      <output className="sr-only" aria-live="polite">
        {anuncio}
      </output>
      <formulario.Subscribe selector={(estado) => estado.values.notas}>
        {(notas) => <IndicadorPasos criterios={criterios} notas={notas} paso={paso} onIr={ir} />}
      </formulario.Subscribe>

      <div className="grid gap-6">
        <div key={paso} className="paso-entra grid content-start gap-6">
          {criterios.map((criterio, i) =>
            i === paso ? (
              <formulario.AppField key={criterio.id} name={`notas.${criterio.id}`}>
                {() => <SelectorNota criterio={criterio} onElegida={avanzarTrasSello} />}
              </formulario.AppField>
            ) : null,
          )}

          {enRevision ? (
            <MarcoTinta semilla="revisar" amplitud={0.3} altoEstimado={520} className="grid gap-5">
              <h2 className="font-titulo text-institucional text-[clamp(2rem,4vw,3rem)] leading-tight">
                Revisar y enviar
              </h2>
              <formulario.Subscribe selector={(estado) => estado.values.notas}>
                {(notas) => (
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-titulo grid size-28 -rotate-6 place-items-center rounded-full border-[3px] border-[#0D2436] bg-[#FFC603] text-center text-3xl leading-none tabular-nums shadow-[4px_4px_0_#0D2436]">
                      {calcularPuntaje(criterios, notas).toFixed(2)}
                    </span>
                    <span className="text-institucional text-lg font-semibold">puntaje sobre 100</span>
                  </div>
                )}
              </formulario.Subscribe>
              <ul className="grid gap-2">
                {criterios.map((criterio, i) => (
                  <formulario.Field key={criterio.id} name={`notas.${criterio.id}`}>
                    {(campo) => (
                      <FilaRevision
                        criterio={criterio}
                        nota={campo.state.value as number | null | undefined}
                        error={aMensajes(campo.state.meta.errors)[0]?.message}
                        onIr={() => ir(i)}
                      />
                    )}
                  </formulario.Field>
                ))}
              </ul>
              <div className="grid gap-3">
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
            </MarcoTinta>
          ) : null}
        </div>
      </div>

      <formulario.Subscribe selector={(estado) => estado.values.notas}>
        {(notas) => (
          <PieCalificar
            notas={criterios.map((c) => notas[c.id])}
            total={calcularPuntaje(criterios, notas)}
            paso={paso}
            enRevision={enRevision}
            enviando={enviando}
            onAnterior={() => ir(paso - 1)}
            onSiguiente={() => ir(paso + 1)}
            aviso={
              fallo ? (
                <Alert variant="destructive">
                  <AlertTitle>No se envió la calificación</AlertTitle>
                  <AlertDescription className="grid gap-2">
                    <span>{fallo.mensaje}</span>
                    {fallo.tipo === "red" || fallo.tipo === "desconocido" ? (
                      <BotonContorno className="w-fit" disabled={enviando} onClick={() => void enviar(fallo.valores)}>
                        Reintentar
                      </BotonContorno>
                    ) : null}
                    {fallo.tipo === "sesion" ? (
                      <EnlaceContorno href="/login" className="w-fit">
                        Volver a entrar
                      </EnlaceContorno>
                    ) : null}
                  </AlertDescription>
                </Alert>
              ) : null
            }
          />
        )}
      </formulario.Subscribe>

      <ConfirmarEnvio
        abierto={porConfirmar !== null}
        total={porConfirmar ? calcularPuntaje(criterios, porConfirmar.notas) : 0}
        penalizada={porConfirmar?.penalizada ?? false}
        notas={criterios.map((c) => ({
          nombre: c.nombre,
          nota: porConfirmar?.notas[c.id] ?? null,
        }))}
        onConfirmar={() => {
          if (porConfirmar) void enviar(porConfirmar)
        }}
        onCancelar={() => setPorConfirmar(null)}
      />
    </form>
  )
}
