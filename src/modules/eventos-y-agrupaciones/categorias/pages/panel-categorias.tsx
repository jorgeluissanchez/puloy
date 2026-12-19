"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { Confirmar } from "@/shared/components/confirmar"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { categoriasQuery, useBorrarCategoria, useGuardarCategoria } from "../api/categorias"
import { siguienteOrden, type Categoria } from "../model/categoria"
import { FormCategoria } from "../ui/form-categoria"
import { TarjetasCategorias } from "../ui/tarjetas-categorias"

const conOrden = (x: Categoria, orden: number) => ({ nombre: x.nombre, descripcion: x.descripcion, orden })

export function PanelCategorias({ eventoId }: { eventoId: string }) {
  const categorias = useQuery(categoriasQuery(supabaseNavegador(), eventoId))
  const guardar = useGuardarCategoria(eventoId)
  const borrar = useBorrarCategoria()
  const [editando, setEditando] = useState<Categoria | "nueva" | null>(null)
  const [porBorrar, setPorBorrar] = useState<Categoria | null>(null)

  if (categorias.isPending) return <Cargando />
  if (categorias.isError) return <ErrorDeCarga />

  return (
    <section aria-labelledby="titulo-categorias" className="grid gap-4">
      <h2 id="titulo-categorias">Categorías</h2>
      {categorias.data.length === 0 ? (
        <p className="text-base">Aún no hay categorías: crea la primera y las agrupaciones podrán competir en ella.</p>
      ) : null}
      <TarjetasCategorias
        categorias={categorias.data}
        onEditar={setEditando}
        onBorrar={setPorBorrar}
        onAgregar={() => setEditando("nueva")}
        onMover={async (c, sentido) => {
          const vecina = categorias.data[categorias.data.indexOf(c) + sentido]
          if (!vecina) return
          try {
            await guardar.mutateAsync({ id: c.id, valores: conOrden(c, vecina.orden) })
            await guardar.mutateAsync({ id: vecina.id, valores: conOrden(vecina, c.orden) })
          } catch (causa) {
            toast.error(mensajeDeError(causa))
          }
        }}
      />
      <DialogoFormulario
        abierto={editando !== null}
        onCerrar={() => setEditando(null)}
        titulo={editando === "nueva" ? "Nueva categoría" : "Editar categoría"}
      >
        {editando ? (
          <FormCategoria
            inicial={
              editando === "nueva"
                ? { nombre: "", descripcion: "", orden: siguienteOrden(categorias.data) }
                : { nombre: editando.nombre, descripcion: editando.descripcion, orden: editando.orden }
            }
            onGuardar={async (valores) => {
              await guardar.mutateAsync(editando === "nueva" ? { valores } : { id: editando.id, valores })
              setEditando(null)
              toast.success("Categoría guardada")
            }}
          />
        ) : null}
      </DialogoFormulario>
      <Confirmar
        abierto={porBorrar !== null}
        titulo={`¿Borrar la categoría «${porBorrar?.nombre ?? ""}»?`}
        descripcion="Solo se puede borrar una categoría sin agrupaciones."
        confirmar="Borrar"
        destructivo
        onCancelar={() => setPorBorrar(null)}
        onConfirmar={async () => {
          if (!porBorrar) return
          try {
            await borrar.mutateAsync(porBorrar.id)
            toast.success("Categoría borrada")
          } catch (causa) {
            toast.error(mensajeDeError(causa))
          }
          setPorBorrar(null)
        }}
      />
    </section>
  )
}
