"use client"

import { useQuery } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { EstadoVacio } from "@/shared/components/estado-vacio"
import { misEventosQuery } from "../api/queries"
import { TarjetaEvento } from "../ui/tarjeta-evento"

export function MisEventosPage() {
  const eventos = useQuery(misEventosQuery(supabaseNavegador()))
  return (
    <div className="grid gap-6">
      <EncabezadoPagina
        titulo="Mis eventos"
        escena
        descripcion="Las noches que te tocan calificar. Entra a una para ver sus agrupaciones."
      />
      {eventos.isPending ? <Cargando /> : null}
      {eventos.isError ? <ErrorDeCarga /> : null}
      {eventos.data?.length === 0 ? (
        <EstadoVacio
          titulo="La tarima aún está a oscuras"
          texto="Aún no tienes eventos asignados. La administración te avisará cuando te asigne uno."
        />
      ) : null}
      <div className="animate-entrada grid gap-4 [animation-delay:0.2s] md:grid-cols-2">
        {eventos.data?.map((evento) => (
          <TarjetaEvento key={evento.id} evento={evento} />
        ))}
      </div>
    </div>
  )
}
