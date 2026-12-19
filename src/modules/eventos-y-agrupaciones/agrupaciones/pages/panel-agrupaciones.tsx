"use client"

import { IconoCategoria } from "@/shared/components/icono-categoria"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { Confirmar } from "@/shared/components/confirmar"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { formatearNoche } from "@/shared/lib/fechas"
import { BotonSello } from "@/shared/components/boton-sello"
import { categoriasQuery } from "../../categorias/api/categorias"
import { eventoQuery } from "../../eventos/api/queries"
import { nochesDelEvento } from "../../eventos/model/evento"
import { rutasAdmin } from "../../rutas"
import { useBorrarAgrupacion, useGuardarAgrupacion } from "../api/mutations"
import { agrupacionesQuery, juradosAsignadosQuery } from "../api/queries"
import {
  categoriaBloqueada,
  siguienteOrdenDeSalida,
  type AgrupacionAdmin,
  type ValoresAgrupacion,
} from "../model/agrupacion"
import { FormAgrupacion } from "../ui/form-agrupacion"
import { ListaAgrupacionesAdmin } from "../ui/lista-agrupaciones-admin"

export function PanelAgrupaciones({ eventoId }: { eventoId: string }) {
  const cliente = supabaseNavegador()
  const agrupaciones = useQuery(agrupacionesQuery(cliente, eventoId))
  const categorias = useQuery(categoriasQuery(cliente, eventoId))
  const evento = useQuery(eventoQuery(cliente, eventoId))
  const totalJurados = useQuery(juradosAsignadosQuery(cliente, eventoId)).data
  const guardar = useGuardarAgrupacion(eventoId)
  const borrar = useBorrarAgrupacion()
  const [editando, setEditando] = useState<AgrupacionAdmin | "nueva" | null>(null)
  const [porBorrar, setPorBorrar] = useState<AgrupacionAdmin | null>(null)

  if (agrupaciones.isPending || categorias.isPending || evento.isPending) return <Cargando />
  if (agrupaciones.isError || categorias.isError || evento.isError) return <ErrorDeCarga />

  const opcionesCategorias = categorias.data.map((c) => ({
    valor: c.id,
    etiqueta: c.nombre,
    icono: <IconoCategoria nombre={c.nombre} className="size-6" />,
  }))
  const noches = nochesDelEvento(evento.data.inicio, evento.data.fin).map((n) => ({
    valor: n,
    etiqueta: formatearNoche(n),
  }))
  const inicial = (a: AgrupacionAdmin | "nueva"): ValoresAgrupacion =>
    a === "nueva"
      ? {
          nombre: "",
          categoriaId: "",
          noche: noches[0]?.valor ?? "",
          orden: siguienteOrdenDeSalida(agrupaciones.data),
          integrantes: null,
          representanteNombre: "",
          representanteCorreo: "",
          representanteTelefono: "",
        }
      : {
          nombre: a.nombre,
          categoriaId: a.categoria.id,
          noche: a.noche,
          orden: a.orden,
          integrantes: a.integrantes,
          representanteNombre: "",
          representanteCorreo: "",
          representanteTelefono: "",
        }

  return (
    <section aria-label="Agrupaciones" className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-titulo">Programa de la noche</h2>
          <p className="text-base">
            {agrupaciones.data.length} agrupaciones en orden de salida. Así subirán a la tarima.
          </p>
        </div>
        <BotonSello onClick={() => setEditando("nueva")} disabled={categorias.data.length === 0}>
          Agregar agrupación
        </BotonSello>
      </div>
      {categorias.data.length === 0 ? (
        <p className="text-muted-foreground">Primero crea las categorías del evento.</p>
      ) : null}
      <ListaAgrupacionesAdmin
        agrupaciones={agrupaciones.data}
        totalJurados={totalJurados}
        enlace={(id) => rutasAdmin.agrupacion(eventoId, id)}
        onEditar={setEditando}
        onBorrar={setPorBorrar}
      />
      <DialogoFormulario
        abierto={editando !== null}
        onCerrar={() => setEditando(null)}
        titulo={editando === "nueva" ? "Nueva agrupación" : "Editar agrupación"}
        descripcion={
          editando && editando !== "nueva" ? "El representante se edita en la ficha de la agrupación." : undefined
        }
      >
        {editando ? (
          <FormAgrupacion
            inicial={inicial(editando)}
            categorias={opcionesCategorias}
            noches={noches}
            categoriaFija={editando !== "nueva" && categoriaBloqueada(editando)}
            onGuardar={async (valores) => {
              await guardar.mutateAsync(
                editando === "nueva" ? { valores } : { id: editando.id, valores, conContacto: false },
              )
              setEditando(null)
              toast.success("Agrupación guardada")
            }}
          />
        ) : null}
      </DialogoFormulario>
      <Confirmar
        abierto={porBorrar !== null}
        titulo={`¿Borrar «${porBorrar?.nombre ?? ""}»?`}
        descripcion="Solo se puede borrar una agrupación sin calificaciones."
        confirmar="Borrar"
        destructivo
        onCancelar={() => setPorBorrar(null)}
        onConfirmar={async () => {
          if (!porBorrar) return
          try {
            await borrar.mutateAsync(porBorrar.id)
            toast.success("Agrupación borrada")
          } catch (causa) {
            toast.error(mensajeDeError(causa))
          }
          setPorBorrar(null)
        }}
      />
    </section>
  )
}
