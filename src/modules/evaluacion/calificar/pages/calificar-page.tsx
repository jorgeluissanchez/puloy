"use client"

import { ViewTransition } from "react"
import { useQuery } from "@tanstack/react-query"
import { BotonVolver, EnlaceContorno } from "@/shared/components/boton-contorno"
import { EnlaceSello } from "@/shared/components/boton-sello"
import { supabaseNavegador } from "@/platform/supabase"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { SelloEnviado } from "@/shared/components/ilustraciones"
import { formatearNoche } from "@/shared/lib/fechas"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { eventoParaCalificarQuery } from "../../agrupaciones-del-evento/api/queries"
import { siguientePorCalificar } from "../../agrupaciones-del-evento/model/orden"
import { rutasEvaluacion } from "../../rutas"
import { InsigniaEstado } from "../../shared/ui/insignia-estado"
import { useEnviarCalificacion } from "../api/mutations"
import { useFichaCalificacion } from "../hooks/use-ficha-calificacion"
import { DetalleCalificacion } from "../ui/detalle-calificacion"
import { FormCalificacion } from "../ui/form-calificacion"

/** `key` por agrupación: al pasar a la siguiente, el estado de envío empieza de cero. */
export function CalificarPage({ eventoId, grupoId }: { eventoId: string; grupoId: string }) {
  return <Calificar key={grupoId} eventoId={eventoId} grupoId={grupoId} />
}

function Calificar({ eventoId, grupoId }: { eventoId: string; grupoId: string }) {
  const ficha = useFichaCalificacion(grupoId)
  const enviar = useEnviarCalificacion(grupoId)
  const evento = useQuery(eventoParaCalificarQuery(supabaseNavegador(), eventoId))

  if (ficha.estado === "cargando") return <Cargando texto="Cargando la agrupación…" />
  if (ficha.estado === "error") return <ErrorDeCarga />

  const anuladas = ficha.calificaciones.filter((c) => c.anulada)
  const motivoBloqueo = ficha.permiso.puede || ficha.vigente || ficha.ficha.descalificada ? null : ficha.permiso.motivo
  const siguiente = evento.data ? siguientePorCalificar(evento.data.agrupaciones, grupoId) : undefined

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-5 lg:max-w-6xl">
      <header className="grid gap-1">
        <div className="flex items-start gap-3">
          <span className="font-titulo text-tradicion -rotate-3 text-[2.75rem] leading-none tabular-nums">
            {String(ficha.ficha.orden).padStart(2, "0")}
          </span>
          <div className="grid min-w-0 flex-1 gap-1">
            <ViewTransition name={`agrupacion-${grupoId}`} share="morph" default="none">
              <h1 className="">{ficha.ficha.nombre}</h1>
            </ViewTransition>
            <p className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="first-letter:uppercase">
                {ficha.ficha.categoria} · {formatearNoche(ficha.ficha.noche)}
              </span>
              <InsigniaEstado estado={ficha.estadoAgrupacion} />
            </p>
          </div>
          <BotonVolver
            href={rutasEvaluacion.evento(eventoId)}
            destino={ficha.ficha.evento.nombre}
            className="shrink-0"
          />
        </div>
      </header>

      {motivoBloqueo ? (
        <Alert>
          <AlertTitle>No puedes calificar ahora</AlertTitle>
          <AlertDescription>{motivoBloqueo}</AlertDescription>
        </Alert>
      ) : null}

      {ficha.ficha.descalificada ? (
        <Alert>
          <AlertTitle>Agrupación descalificada</AlertTitle>
          <AlertDescription>Motivo: {ficha.ficha.motivoDescalificacion}</AlertDescription>
        </Alert>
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
            <Alert>
              <AlertDescription>Tu calificación anterior fue anulada. Puedes enviar una nueva.</AlertDescription>
            </Alert>
          ) : null}
          <FormCalificacion
            grupoId={grupoId}
            criterios={ficha.criterios}
            onEnviar={(valores) => enviar.mutateAsync(valores)}
            agrupacion={{ orden: ficha.ficha.orden, nombre: ficha.ficha.nombre, categoria: ficha.ficha.categoria }}
          />
        </>
      ) : null}
    </div>
  )
}
