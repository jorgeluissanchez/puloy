"use client"

import { Ban, Pencil, Undo2 } from "lucide-react"
import { useState, type ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { Confirmar } from "@/shared/components/confirmar"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { formatearNoche } from "@/shared/lib/fechas"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { Button } from "@/shared/ui/button"
import { categoriasQuery } from "../../categorias/api/categorias"
import { nochesDelEvento } from "../../eventos/model/evento"
import { rutasAdmin } from "../../rutas"
import { useDescalificacion, useGuardarAgrupacion } from "../api/mutations"
import { fichaAdminQuery } from "../api/queries"
import { categoriaBloqueada } from "../model/agrupacion"
import { FichaAgrupacion } from "../ui/ficha-agrupacion"
import { FormAgrupacion } from "../ui/form-agrupacion"
import { FormDescalificacion } from "../ui/form-descalificacion"

/** Ficha de administración. `calificaciones` lo aporta el módulo evaluacion (se compone en app/). */
export function AgrupacionPage({
  eventoId,
  grupoId,
  calificaciones,
}: {
  eventoId: string
  grupoId: string
  calificaciones: ReactNode
}) {
  const cliente = supabaseNavegador()
  const ficha = useQuery(fichaAdminQuery(cliente, grupoId))
  const categorias = useQuery(categoriasQuery(cliente, eventoId))
  const guardar = useGuardarAgrupacion(eventoId)
  const descalificacion = useDescalificacion(grupoId)
  const [dialogo, setDialogo] = useState<"editar" | "descalificar" | "revertir" | null>(null)

  if (ficha.isPending || categorias.isPending) return <Cargando />
  if (ficha.isError || categorias.isError) return <ErrorDeCarga />

  const { agrupacion, representante, evento } = ficha.data
  const cerrar = () => setDialogo(null)

  return (
    <div className="grid gap-6">
      <EncabezadoPagina
        titulo={agrupacion.nombre}
        volver={{ href: `${rutasAdmin.evento(eventoId)}?pestana=agrupaciones` as never, texto: evento.nombre }}
        acciones={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setDialogo("editar")}>
              <Pencil aria-hidden />
              Editar
            </Button>
            {agrupacion.descalificada ? (
              <Button variant="outline" onClick={() => setDialogo("revertir")}>
                <Undo2 aria-hidden />
                Revertir descalificación
              </Button>
            ) : (
              <Button variant="destructive" onClick={() => setDialogo("descalificar")}>
                <Ban aria-hidden />
                Descalificar
              </Button>
            )}
          </div>
        }
      />
      {agrupacion.descalificada ? (
        <Alert>
          <AlertTitle>Agrupación descalificada</AlertTitle>
          <AlertDescription>Motivo: {agrupacion.motivoDescalificacion}</AlertDescription>
        </Alert>
      ) : null}
      <FichaAgrupacion agrupacion={agrupacion} representante={representante} />
      {calificaciones}

      <DialogoFormulario abierto={dialogo === "editar"} onCerrar={cerrar} titulo="Editar agrupación">
        <FormAgrupacion
          inicial={{
            nombre: agrupacion.nombre,
            categoriaId: agrupacion.categoria.id,
            noche: agrupacion.noche,
            orden: agrupacion.orden,
            integrantes: agrupacion.integrantes,
            representanteNombre: representante?.nombre ?? "",
            representanteCorreo: representante?.correo ?? "",
            representanteTelefono: representante?.telefono ?? "",
          }}
          categorias={categorias.data.map((c) => ({ valor: c.id, etiqueta: c.nombre }))}
          noches={nochesDelEvento(evento.inicio, evento.fin).map((n) => ({ valor: n, etiqueta: formatearNoche(n) }))}
          categoriaFija={categoriaBloqueada(agrupacion)}
          onGuardar={async (valores) => {
            await guardar.mutateAsync({ id: grupoId, valores })
            cerrar()
            toast.success("Agrupación guardada")
          }}
        />
      </DialogoFormulario>
      <DialogoFormulario
        abierto={dialogo === "descalificar"}
        onCerrar={cerrar}
        titulo={`Descalificar «${agrupacion.nombre}»`}
      >
        <FormDescalificacion
          onDescalificar={async (motivo) => {
            try {
              await descalificacion.mutateAsync(motivo)
              toast.success("Agrupación descalificada")
            } catch (causa) {
              toast.error(mensajeDeError(causa))
            }
            cerrar()
          }}
        />
      </DialogoFormulario>
      <Confirmar
        abierto={dialogo === "revertir"}
        titulo="¿Revertir la descalificación?"
        descripcion="La agrupación vuelve al ranking y los jurados podrán calificarla si la calificación está abierta."
        confirmar="Revertir"
        onCancelar={cerrar}
        onConfirmar={async () => {
          await descalificacion.mutateAsync(null)
          cerrar()
          toast.success("Descalificación revertida")
        }}
      />
    </div>
  )
}
