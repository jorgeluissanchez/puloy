"use client"

import { Plus } from "lucide-react"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { Confirmar } from "@/shared/components/confirmar"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { Button } from "@/shared/ui/button"
import { categoriasQuery, useBorrarCategoria, useGuardarCategoria } from "../api/categorias"
import { siguienteOrden, type Categoria } from "../model/categoria"
import { FormCategoria } from "../ui/form-categoria"
import { TablaCategorias } from "../ui/tabla-categorias"

export function PanelCategorias({ eventoId }: { eventoId: string }) {
  const categorias = useQuery(categoriasQuery(supabaseNavegador(), eventoId))
  const guardar = useGuardarCategoria(eventoId)
  const borrar = useBorrarCategoria()
  const [editando, setEditando] = useState<Categoria | "nueva" | null>(null)
  const [porBorrar, setPorBorrar] = useState<Categoria | null>(null)

  if (categorias.isPending) return <Cargando />
  if (categorias.isError) return <ErrorDeCarga />

  return (
    <section aria-label="Categorías" className="bg-card grid gap-3 rounded-xl border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg">Categorías</h2>
        <Button variant="outline" onClick={() => setEditando("nueva")}>
          <Plus aria-hidden />
          Agregar categoría
        </Button>
      </div>
      {categorias.data.length === 0 ? (
        <p className="text-muted-foreground">Aún no hay categorías. Agrega la primera.</p>
      ) : null}
      <TablaCategorias categorias={categorias.data} onEditar={setEditando} onBorrar={setPorBorrar} />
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
