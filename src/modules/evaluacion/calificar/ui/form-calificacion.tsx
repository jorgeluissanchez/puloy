"use client"

import { BotonContorno, EnlaceContorno } from "@/shared/components/boton-contorno"
import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { MarcoTinta } from "@/shared/components/marco-tinta"
import { cn } from "@/shared/lib/utils"
import { mensajeDeError, tipoDeError, type TipoDeError } from "@/platform/supabase"
import { aMensajes, useFormulario } from "@/shared/forms"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { BotonSello } from "@/shared/components/boton-sello"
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
import { colorNota, SelectorNota } from "./selector-nota"
import { IndicadorPasos } from "./indicador-pasos"
import { AgrupacionAlCalificar } from "./agrupacion-al-calificar"
import { TotalEnVivo } from "./total-en-vivo"

interface Props {
  criterios: readonly Criterio[]
  onEnviar: (valores: CalificacionValida) => Promise<unknown>
  /** Con id, las notas se guardan en este equipo mientras se escriben y se recuperan al volver. */
  grupoId?: string
  /** Para la columna de la agrupación en escritorio. */
  agrupacion?: { orden: number; nombre: string; categoria: string }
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

export function FormCalificacion({ criterios, onEnviar, grupoId, agrupacion }: Props) {
  const n = criterios.length
  const [paso, ir] = usePaso(n + 1)
  const enRevision = paso === n
  const temporizador = useRef<number | undefined>(undefined)
  const avanzarTrasSello = () => {
    window.clearTimeout(temporizador.current)
    const desde = paso
    temporizador.current = window.setTimeout(() => ir(desde + 1), PAUSA_SELLO_MS)
  }
  useEffect(() => () => window.clearTimeout(temporizador.current), [])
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
      className="grid gap-4"
      onSubmit={(evento) => {
        evento.preventDefault()
        ir(n)
        void formulario.handleSubmit()
      }}
    >
      <output className="sr-only" aria-live="polite">
        {anuncio}
      </output>
      <formulario.Subscribe selector={(estado) => estado.values.notas}>
        {(notas) => <IndicadorPasos criterios={criterios} notas={notas} paso={paso} onIr={ir} />}
      </formulario.Subscribe>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        {agrupacion ? (
          <formulario.Subscribe selector={(estado) => estado.values.notas[criterios[paso]?.id ?? ""]}>
            {(nota) => <AgrupacionAlCalificar agrupacion={agrupacion} nota={nota ?? null} />}
          </formulario.Subscribe>
        ) : null}

        <div key={paso} className="paso-entra grid content-start gap-6">
          {criterios.map((criterio, i) =>
            i === paso ? (
              <formulario.AppField key={criterio.id} name={`notas.${criterio.id}`}>
                {() => <SelectorNota criterio={criterio} numero={i + 1} total={n} onElegida={avanzarTrasSello} />}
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
                    {(campo) => {
                      const nota = campo.state.value as number | null | undefined
                      const conNota = nota !== null && nota !== undefined
                      const error = aMensajes(campo.state.meta.errors)[0]?.message
                      return (
                        <li className="grid gap-1 border-b-2 border-dashed border-[#0D2436]/25 pb-2 last:border-0">
                          <div className="flex items-center gap-3">
                            <span
                              className="grid size-12 shrink-0 place-items-center rounded-xl border-[2.5px] border-[#0D2436] text-xl font-black tabular-nums"
                              style={
                                conNota
                                  ? { background: colorNota(nota).fondo, color: colorNota(nota).texto }
                                  : undefined
                              }
                            >
                              {conNota ? nota : "–"}
                            </span>
                            <span className="text-institucional min-w-0 flex-1 text-base font-bold">
                              {criterio.nombre}
                            </span>
                            <BotonContorno onClick={() => ir(i)} aria-label={`Cambiar ${criterio.nombre}`}>
                              Cambiar
                            </BotonContorno>
                          </div>
                          {error ? <p className="font-titulo text-tradicion text-base tracking-wide">{error}</p> : null}
                        </li>
                      )
                    }}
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

      <div className="sticky bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-20 -mx-4 grid gap-2 border-t bg-white/95 px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-16px_rgb(16_35_53/0.35)] backdrop-blur md:mx-0 md:rounded-2xl md:border md:pt-3">
        {fallo ? (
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
        ) : null}
        <formulario.Subscribe selector={(estado) => estado.values.notas}>
          {(notas) => (
            <div className="grid gap-2 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <TotalEnVivo
                total={calcularPuntaje(criterios, notas)}
                calificados={Object.values(notas).filter((valor) => valor !== null && valor !== undefined).length}
                criterios={criterios.length}
              />
              <div className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-2 sm:flex sm:items-center">
                <BotonContorno onClick={() => ir(paso - 1)} disabled={paso === 0} className="px-4">
                  Anterior
                </BotonContorno>
                {enRevision ? null : (
                  <BotonContorno onClick={() => ir(paso + 1)} className="px-4">
                    Siguiente
                  </BotonContorno>
                )}
                <BotonSello
                  type="submit"
                  cargando={enviando}
                  textoCargando="Enviando…"
                  className={cn(enRevision && "col-span-2")}
                >
                  Revisar y enviar
                </BotonSello>
              </div>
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
