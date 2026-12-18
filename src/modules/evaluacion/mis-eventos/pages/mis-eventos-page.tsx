"use client"

import { useQuery } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { misEventosQuery } from "../api/queries"
import { TarjetaEvento } from "../ui/tarjeta-evento"

export function MisEventosPage() {
  const eventos = useQuery(misEventosQuery(supabaseNavegador()))
  return (
    <div className="grid gap-6">
      <EncabezadoPagina titulo="Mis eventos" />
      {eventos.isPending ? <Cargando /> : null}
      {eventos.isError ? <ErrorDeCarga /> : null}
      {eventos.data?.length === 0 ? (
        <p>Aún no tienes eventos asignados. La administración te avisará cuando te asigne uno.</p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        {eventos.data?.map((evento) => (
          <TarjetaEvento key={evento.id} evento={evento} />
        ))}
      </div>
    </div>
  )
}
