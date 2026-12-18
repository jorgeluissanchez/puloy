"use client"

import { Alert, AlertDescription } from "@/shared/ui/alert"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { formatearNoche } from "@/shared/lib/fechas"
import { rutasEvaluacion } from "../../rutas"
import { InsigniaEstado } from "../../shared/ui/insignia-estado"
import { useEnviarCalificacion } from "../api/mutations"
import { useFichaCalificacion } from "../hooks/use-ficha-calificacion"
import { DetalleCalificacion } from "../ui/detalle-calificacion"
import { FormCalificacion } from "../ui/form-calificacion"

/** Compone; no calcula. Reglas en `model/`, transporte en `api/`. */
export function CalificarPage({ eventoId, grupoId }: { eventoId: string; grupoId: string }) {
  const ficha = useFichaCalificacion(grupoId)
  const enviar = useEnviarCalificacion(grupoId)

  if (ficha.estado === "cargando") return <Cargando texto="Cargando la agrupación…" />
  if (ficha.estado === "error") return <ErrorDeCarga />

  const anuladas = ficha.calificaciones.filter((c) => c.anulada)

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <EncabezadoPagina
        titulo={ficha.ficha.nombre}
        volver={{ href: rutasEvaluacion.evento(eventoId), texto: ficha.ficha.evento.nombre }}
        descripcion={
          <span className="flex flex-wrap items-center gap-2">
            {ficha.ficha.categoria} · Orden {ficha.ficha.orden} · {formatearNoche(ficha.ficha.noche)}
            <InsigniaEstado estado={ficha.estadoAgrupacion} />
          </span>
        }
      />

      {ficha.ficha.descalificada ? (
        <Alert>
          <AlertDescription>Agrupación descalificada. Motivo: {ficha.ficha.motivoDescalificacion}</AlertDescription>
        </Alert>
      ) : null}

      {ficha.vigente ? (
        <div className="animate-sello">
          <DetalleCalificacion criterios={ficha.criterios} calificacion={ficha.vigente} />
        </div>
      ) : null}

      {anuladas.map((calificacion) => (
        <DetalleCalificacion key={calificacion.id} criterios={ficha.criterios} calificacion={calificacion} />
      ))}

      {ficha.permiso.puede ? (
        <>
          {anuladas.length > 0 ? <p>Tu calificación anterior fue anulada. Puedes enviar una nueva.</p> : null}
          <FormCalificacion criterios={ficha.criterios} onEnviar={(valores) => enviar.mutateAsync(valores)} />
        </>
      ) : !ficha.vigente && !ficha.ficha.descalificada ? (
        <Alert>
          <AlertDescription>{ficha.permiso.motivo}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  )
}
