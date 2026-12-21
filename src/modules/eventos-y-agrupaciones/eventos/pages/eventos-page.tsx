"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { BotonSello } from "@/shared/components/boton-sello"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { EstadoVacio } from "@/shared/components/estado-vacio"
import { rutasAdmin } from "../../rutas"
import { useCrearEvento, useGuardarImagenEvento } from "../api/mutations"
import { consultasEvento } from "../api/consultas"
import { eventosQuery } from "../api/queries"
import { FormEvento } from "../ui/form-evento"
import { ListaEventos } from "../ui/lista-eventos"

export function EventosPage() {
  const router = useRouter()
  const [creando, setCreando] = useState(false)
  const eventos = useQuery(eventosQuery())
  const crear = useCrearEvento()
  const guardarImagen = useGuardarImagenEvento()
  const abiertos = eventos.data?.filter((e) => e.calificacionHabilitada).length ?? 0

  const botonCrear = <BotonSello onClick={() => setCreando(true)}>Crear evento</BotonSello>

  return (
    <div className="grid gap-6">
      <EncabezadoPagina
        titulo={
          <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-2">
            Eventos
            {abiertos > 0 ? (
              <span className="text-institucional rotate-3 rounded-lg border-[2.5px] border-[#0D2436] bg-[#01A934] px-2.5 py-0.5 font-sans text-base font-black shadow-[2px_2px_0_#0D2436]">
                {abiertos === 1 ? "1 evento abierto" : `${abiertos} eventos abiertos`}
              </span>
            ) : null}
          </span>
        }
      />
      {eventos.isPending ? <Cargando /> : null}
      {eventos.isError ? <ErrorDeCarga /> : null}
      {eventos.data?.length === 0 ? (
        <EstadoVacio
          titulo="Crea tu primer evento"
          texto="Configura las fechas, las categorías, las agrupaciones y los jurados de la Noche de Orquestas."
          accion={botonCrear}
        />
      ) : null}
      {eventos.data?.length ? (
        <ListaEventos consultas={consultasEvento} eventos={eventos.data} onCrear={() => setCreando(true)} />
      ) : null}
      <DialogoFormulario abierto={creando} onCerrar={() => setCreando(false)} titulo="Nuevo evento">
        <FormEvento
          onGuardar={async (valores, imagen) => {
            const evento = await crear.mutateAsync(valores)
            if (imagen) await guardarImagen.mutateAsync({ id: evento.id, cambio: imagen })
            setCreando(false)
            router.push(rutasAdmin.evento(evento.id))
          }}
        />
      </DialogoFormulario>
    </div>
  )
}
