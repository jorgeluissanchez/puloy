"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { calificacionesEventoQuery, useAnularCalificacion } from "../api/calificaciones"
import {
  FILTRO_INICIAL,
  agruparPorAgrupacion,
  filtrarCalificaciones,
  juradosDe,
  type CalificacionAdmin,
  type Filtro,
} from "../model/calificacion-admin"
import { FormAnulacion } from "../ui/form-anulacion"
import { FiltrosChips } from "../ui/filtros-chips"
import { FranjaAgrupacion } from "../ui/franja-agrupacion"
import { LineaCalificacion } from "../ui/linea-calificacion"

/** Con `grupoId` muestra solo esa agrupación (ficha); sin él, todo el evento (pestaña). */
export function PanelCalificaciones({ eventoId, grupoId }: { eventoId: string; grupoId?: string }) {
  const consulta = useQuery(calificacionesEventoQuery(supabaseNavegador(), eventoId))
  const anular = useAnularCalificacion()
  const [filtro, setFiltro] = useState<Filtro>(FILTRO_INICIAL)
  const [porAnular, setPorAnular] = useState<CalificacionAdmin | null>(null)

  if (consulta.isPending) return <Cargando />
  if (consulta.isError) return <ErrorDeCarga />
  const delAlcance = grupoId ? consulta.data.filter((c) => c.grupo.id === grupoId) : consulta.data
  const filtradas = filtrarCalificaciones(delAlcance, filtro)

  return (
    <section aria-label="Calificaciones" className="grid gap-4">
      <FiltrosChips filtro={filtro} jurados={juradosDe(delAlcance)} onCambiar={setFiltro} />
      {filtradas.length === 0 ? <p className="text-muted-foreground">No hay calificaciones con este filtro.</p> : null}
      {grupoId && filtradas.length === 0 ? null : grupoId ? (
        <ul
          aria-label="Calificaciones de la agrupación"
          className="bg-card grid rounded-2xl border-[2.5px] border-[#0D2436] px-4 py-1 shadow-[4px_4px_0_#0D2436] sm:px-5"
        >
          {filtradas.map((c) => (
            <li key={c.id} className="grid border-[#0D2436]/15 not-first:border-t">
              <LineaCalificacion calificacion={c} onAnular={setPorAnular} />
            </li>
          ))}
        </ul>
      ) : (
        // Con un filtro activo las franjas llegan abiertas también en móvil: se filtra para ver.
        <ul key={`${filtro.juradoId}-${filtro.estado}`} className="grid gap-4">
          {agruparPorAgrupacion(filtradas).map((franja) => (
            <FranjaAgrupacion
              key={franja.grupo.id}
              franja={franja}
              abiertaInicial={filtro.juradoId !== "" || filtro.estado !== "todas"}
              onAnular={setPorAnular}
            />
          ))}
        </ul>
      )}
      <DialogoFormulario
        abierto={porAnular !== null}
        onCerrar={() => setPorAnular(null)}
        titulo="Anular calificación"
        descripcion={porAnular ? `${porAnular.jurado.nombre} · ${porAnular.grupo.nombre}` : undefined}
      >
        <FormAnulacion
          onAnular={async (motivo) => {
            if (!porAnular) return
            try {
              await anular.mutateAsync({ id: porAnular.id, motivo })
              toast.success("Calificación anulada")
              setPorAnular(null)
            } catch (causa) {
              toast.error(mensajeDeError(causa))
            }
          }}
        />
      </DialogoFormulario>
    </section>
  )
}
