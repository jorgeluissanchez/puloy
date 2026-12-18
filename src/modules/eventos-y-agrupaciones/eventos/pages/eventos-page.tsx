"use client"

import { Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { EstadoVacio } from "@/shared/components/estado-vacio"
import { Button } from "@/shared/ui/button"
import { rutasAdmin } from "../../rutas"
import { useCrearEvento } from "../api/mutations"
import { eventosQuery } from "../api/queries"
import { FormEvento } from "../ui/form-evento"
import { ListaEventos } from "../ui/lista-eventos"

export function EventosPage() {
  const router = useRouter()
  const [creando, setCreando] = useState(false)
  const eventos = useQuery(eventosQuery(supabaseNavegador()))
  const crear = useCrearEvento()

  const botonCrear = (
    <Button size="lg" onClick={() => setCreando(true)}>
      <Plus aria-hidden />
      Crear evento
    </Button>
  )

  return (
    <div className="grid gap-6">
      <EncabezadoPagina titulo="Eventos" acciones={eventos.data?.length ? botonCrear : null} />
      {eventos.isPending ? <Cargando /> : null}
      {eventos.isError ? <ErrorDeCarga /> : null}
      {eventos.data?.length === 0 ? (
        <EstadoVacio
          titulo="Crea tu primer evento"
          texto="Configura las fechas, las categorías, las agrupaciones y los jurados de la Noche de Orquestas."
          accion={botonCrear}
        />
      ) : null}
      {eventos.data?.length ? <ListaEventos eventos={eventos.data} /> : null}
      <DialogoFormulario abierto={creando} onCerrar={() => setCreando(false)} titulo="Nuevo evento">
        <FormEvento
          onGuardar={async (valores) => {
            const evento = await crear.mutateAsync(valores)
            setCreando(false)
            router.push(rutasAdmin.evento(evento.id))
          }}
        />
      </DialogoFormulario>
    </div>
  )
}
