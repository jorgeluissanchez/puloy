"use client"

import { useState, ViewTransition } from "react"
import { AvisoDescalificada } from "@/shared/components/aviso-descalificada"
import { AvisoTinta } from "@/shared/components/aviso-tinta"
import { useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { EnlaceContorno } from "@/shared/components/boton-contorno"
import { CabeceraSticky } from "@/shared/components/cabecera-sticky"
import { EnlaceSello } from "@/shared/components/boton-sello"

import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { SelloEnviado } from "@/shared/components/ilustraciones"
import { IconoCategoria, tintaCategoria } from "@/shared/components/icono-categoria"
import { eventoParaCalificarQuery } from "../../agrupaciones-del-evento/api/queries"
import { siguientePorCalificar } from "../../agrupaciones-del-evento/model/orden"
import { rutasEvaluacion } from "../../rutas"
import { useEnviarCalificacion } from "../api/mutations"
import { useFichaCalificacion } from "../hooks/use-ficha-calificacion"
import { borrarBorrador } from "../model/borrador"
import { DialogoConfirmar } from "@/shared/components/confirmar"
import { DetalleCalificacion } from "../ui/detalle-calificacion"
import { FormCalificacion } from "../ui/form-calificacion"

/** `key` por agrupación: al pasar a la siguiente, el estado de envío empieza de cero. */
export function CalificarPage({ eventoId, grupoId }: { eventoId: string; grupoId: string }) {
  return <Calificar key={grupoId} eventoId={eventoId} grupoId={grupoId} />
}

function Calificar({ eventoId, grupoId }: { eventoId: string; grupoId: string }) {
  const ficha = useFichaCalificacion(grupoId)
  const enviar = useEnviarCalificacion(grupoId)
  const evento = useQuery(eventoParaCalificarQuery(eventoId))
  const router = useRouter()
  const [pendiente, setPendiente] = useState(false)
  const [avisoSalir, setAvisoSalir] = useState(false)

  if (ficha.estado === "cargando") return <Cargando texto="Cargando la agrupación…" />
  if (ficha.estado === "error") return <ErrorDeCarga />

  const anuladas = ficha.calificaciones.filter((c) => c.anulada)
  const motivoBloqueo = ficha.permiso.puede || ficha.vigente || ficha.ficha.descalificada ? null : ficha.permiso.motivo
  const siguiente = evento.data ? siguientePorCalificar(evento.data.agrupaciones, grupoId) : undefined

  return (
    <div className="grid gap-5">
      <CabeceraSticky
        ancho="max-w-2xl"
        volver={{
          href: rutasEvaluacion.evento(eventoId),
          etiqueta: "Volver al evento",
          onClick: (clic) => {
            if (!pendiente || !ficha.permiso.puede || enviar.isSuccess) return
            clic.preventDefault()
            setAvisoSalir(true)
          },
        }}
        placa={{ numero: ficha.ficha.orden, ...tintaCategoria(ficha.ficha.categoria) }}
        titulo={
          <ViewTransition name={`agrupacion-${grupoId}`} share="morph" default="none">
            <span>{ficha.ficha.nombre}</span>
          </ViewTransition>
        }
        detalle={
          <p className="text-institucional inline-flex items-center gap-1.5 text-sm font-semibold md:text-base">
            <IconoCategoria nombre={ficha.ficha.categoria} className="size-4 md:size-5" />
            {ficha.ficha.categoria}
          </p>
        }
      />
      <div className="mx-auto grid w-full max-w-2xl gap-5">
        {motivoBloqueo ? (
          <AvisoTinta tono="alerta" titulo="No puedes calificar ahora">
            {motivoBloqueo}
          </AvisoTinta>
        ) : null}

        {ficha.ficha.descalificada ? (
          <AvisoDescalificada titulo="Esta agrupación no se califica" motivo={ficha.ficha.motivoDescalificacion}>
            {siguiente ? (
              <EnlaceSello href={rutasEvaluacion.agrupacion(eventoId, siguiente.id)} className="mt-2">
                Calificar la siguiente
              </EnlaceSello>
            ) : (
              <EnlaceContorno href={rutasEvaluacion.evento(eventoId)} className="mt-2">
                Volver al evento
              </EnlaceContorno>
            )}
          </AvisoDescalificada>
        ) : null}

        {enviar.isSuccess && ficha.vigente ? (
          <section
            aria-labelledby="titulo-enviada"
            className="relative isolate grid justify-items-center gap-2 overflow-hidden rounded-[2rem_1.5rem_1.8rem_1.4rem] border-[3px] border-[#0D2436] bg-white px-5 pt-8 pb-6 text-center shadow-[5px_6px_0_#0D2436]"
          >
            <CapaAfiche id="mariposa-02" className="animate-vaiven absolute top-4 left-6 w-12 -rotate-12" />
            <CapaAfiche
              id="mariposa-07"
              className="animate-vaiven absolute top-10 right-8 w-10 rotate-12 [animation-delay:600ms]"
            />
            <div className="flex items-end justify-center gap-1">
              <CapaAfiche id="perro" className="animate-brotar w-32 -scale-x-100 sm:w-40" />
              <SelloEnviado className="size-24 -translate-y-6 sm:size-28" />
            </div>
            <h2 id="titulo-enviada" className="linea-mascara font-titulo text-h2">
              <span className="animate-subir-linea block [animation-delay:200ms]">¡Calificación enviada!</span>
            </h2>
            <p className="text-base">Quedó registrada y ya no se puede modificar.</p>
            {siguiente ? (
              <EnlaceSello href={rutasEvaluacion.agrupacion(eventoId, siguiente.id)} className="mt-2">
                Calificar la siguiente
              </EnlaceSello>
            ) : (
              <EnlaceContorno href={rutasEvaluacion.evento(eventoId)} className="mt-2">
                Volver al evento
              </EnlaceContorno>
            )}
          </section>
        ) : null}

        {ficha.vigente ? <DetalleCalificacion criterios={ficha.criterios} calificacion={ficha.vigente} /> : null}

        {anuladas.map((calificacion) => (
          <DetalleCalificacion key={calificacion.id} criterios={ficha.criterios} calificacion={calificacion} />
        ))}

        {ficha.permiso.puede ? (
          <>
            {anuladas.length > 0 ? (
              <AvisoTinta tono="info" titulo="Tu calificación anterior fue anulada">
                Puedes enviar una nueva.
              </AvisoTinta>
            ) : null}
            <FormCalificacion
              grupoId={grupoId}
              criterios={ficha.criterios}
              onEnviar={(valores) => enviar.mutateAsync(valores)}
              onPendiente={setPendiente}
            />
          </>
        ) : null}

        <DialogoConfirmar
          abierto={avisoSalir}
          quedarse
          titulo="¿Salir sin enviar?"
          descripcion="Las notas que llevas de esta agrupación se borrarán."
          cancelar="Seguir calificando"
          confirmar="Salir sin enviar"
          onCancelar={() => setAvisoSalir(false)}
          onConfirmar={() => {
            borrarBorrador(window.localStorage, grupoId)
            setPendiente(false)
            setAvisoSalir(false)
            router.push(rutasEvaluacion.evento(eventoId))
          }}
        />
      </div>
    </div>
  )
}
