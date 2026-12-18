"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { Label } from "@/shared/ui/label"
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select"
import { calificacionesEventoQuery, useAnularCalificacion } from "../api/calificaciones"
import {
  FILTRO_INICIAL,
  filtrarCalificaciones,
  juradosDe,
  type CalificacionAdmin,
  type EstadoFiltro,
  type Filtro,
} from "../model/calificacion-admin"
import { FormAnulacion } from "../ui/form-anulacion"
import { TablaCalificaciones } from "../ui/tabla-calificaciones"

/** Con `grupoId` muestra solo esa agrupación (ficha); sin él, todo el evento (pestaña). */
export function PanelCalificaciones({ eventoId, grupoId }: { eventoId: string; grupoId?: string }) {
  const consulta = useQuery(calificacionesEventoQuery(supabaseNavegador(), eventoId))
  const anular = useAnularCalificacion()
  const [filtro, setFiltro] = useState<Filtro>(FILTRO_INICIAL)
  const [porAnular, setPorAnular] = useState<CalificacionAdmin | null>(null)

  if (consulta.isPending) return <Cargando />
  if (consulta.isError) return <ErrorDeCarga />
  const delAlcance = grupoId ? consulta.data.filter((c) => c.grupo.id === grupoId) : consulta.data

  return (
    <section aria-label="Calificaciones" className="grid gap-4">
      <div className="flex flex-wrap gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="filtro-jurado">Jurado</Label>
          <NativeSelect
            id="filtro-jurado"
            value={filtro.juradoId}
            onChange={(e) => setFiltro({ ...filtro, juradoId: e.target.value })}
          >
            <NativeSelectOption value="">Todos</NativeSelectOption>
            {juradosDe(delAlcance).map((j) => (
              <NativeSelectOption key={j.valor} value={j.valor}>
                {j.etiqueta}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="filtro-estado">Estado</Label>
          <NativeSelect
            id="filtro-estado"
            value={filtro.estado}
            onChange={(e) => setFiltro({ ...filtro, estado: e.target.value as EstadoFiltro })}
          >
            <NativeSelectOption value="todas">Todas</NativeSelectOption>
            <NativeSelectOption value="vigentes">Vigentes</NativeSelectOption>
            <NativeSelectOption value="anuladas">Anuladas</NativeSelectOption>
          </NativeSelect>
        </div>
      </div>
      <TablaCalificaciones
        calificaciones={filtrarCalificaciones(delAlcance, filtro)}
        mostrarAgrupacion={!grupoId}
        onAnular={setPorAnular}
      />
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
