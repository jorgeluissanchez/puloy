"use client"

import Link from "next/link"
import { ViewTransition } from "react"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, ChevronLeft } from "lucide-react"
import { supabaseNavegador } from "@/platform/supabase"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { SelloEnviado } from "@/shared/components/ilustraciones"
import { formatearNoche } from "@/shared/lib/fechas"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { Button } from "@/shared/ui/button"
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
    <div className="mx-auto grid w-full max-w-2xl gap-5">
      <header className="grid gap-1">
        <Link
          href={rutasEvaluacion.evento(eventoId)}
          className="text-muted-foreground hover:text-foreground -ml-1 inline-flex min-h-11 w-fit items-center gap-1 px-1 text-sm font-medium"
        >
          <ChevronLeft className="size-4" aria-hidden />
          {ficha.ficha.evento.nombre}
        </Link>
        <div className="flex items-start gap-3">
          <span className="font-titulo text-tradicion -rotate-3 text-[2.75rem] leading-none tabular-nums">
            {String(ficha.ficha.orden).padStart(2, "0")}
          </span>
          <div className="grid min-w-0 flex-1 gap-1">
            <ViewTransition name={`agrupacion-${grupoId}`} share="morph" default="none">
              <h1 className="font-sans text-2xl leading-tight font-bold md:text-3xl">{ficha.ficha.nombre}</h1>
            </ViewTransition>
            <p className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="first-letter:uppercase">
                {ficha.ficha.categoria} · {formatearNoche(ficha.ficha.noche)}
              </span>
              <InsigniaEstado estado={ficha.estadoAgrupacion} />
            </p>
          </div>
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
          className="relative isolate grid justify-items-center gap-2 overflow-hidden rounded-2xl border bg-white px-5 pt-6 pb-5 text-center"
        >
          <div className="flex items-end justify-center gap-1">
            <CapaAfiche id="perro" className="animate-brotar w-32 -scale-x-100 sm:w-40" />
            <SelloEnviado className="size-24 -translate-y-6 sm:size-28" />
          </div>
          <h2 id="titulo-enviada" className="linea-mascara font-titulo text-h2">
            <span className="animate-subir-linea block [animation-delay:200ms]">Calificación enviada</span>
          </h2>
          <p className="text-muted-foreground text-sm">Quedó registrada y ya no se puede modificar.</p>
          {siguiente ? (
            <Button
              size="lg"
              className="mt-2 h-auto min-h-14 w-full text-base whitespace-normal"
              render={<Link href={rutasEvaluacion.agrupacion(eventoId, siguiente.id)} />}
            >
              Calificar la siguiente: {siguiente.nombre}
              <ArrowRight aria-hidden />
            </Button>
          ) : (
            <Button size="lg" className="mt-2 h-12 w-full" render={<Link href={rutasEvaluacion.evento(eventoId)} />}>
              Volver al evento
            </Button>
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
          />
        </>
      ) : null}
    </div>
  )
}
