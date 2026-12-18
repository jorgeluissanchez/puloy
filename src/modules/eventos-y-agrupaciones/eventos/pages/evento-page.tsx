"use client"

import { Pencil } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useState, type ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { mensajeDeError, supabaseNavegador } from "@/platform/supabase"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { CapsulaFecha } from "@/shared/components/marca-carnaval"
import { formatearFecha } from "@/shared/lib/fechas"
import { Button } from "@/shared/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs"
import { toast } from "sonner"
import { rutasAdmin } from "../../rutas"
import { useActualizarEvento, useCambiarInterruptor } from "../api/mutations"
import { eventoQuery } from "../api/queries"
import { aValores } from "../model/evento"
import { FormEvento } from "../ui/form-evento"
import { InterruptoresEvento } from "../ui/interruptores-evento"

export interface Pestana {
  valor: string
  titulo: string
  contenido: ReactNode
}

/** Datos del evento + interruptores + pestañas (cada pestaña la aporta su módulo; se componen en app/). */
export function EventoPage({ eventoId, pestanas }: { eventoId: string; pestanas: readonly Pestana[] }) {
  const router = useRouter()
  const ruta = usePathname()
  const parametros = useSearchParams()
  const [editando, setEditando] = useState(false)
  const evento = useQuery(eventoQuery(supabaseNavegador(), eventoId))
  const actualizar = useActualizarEvento(eventoId)
  const interruptor = useCambiarInterruptor(eventoId)

  if (evento.isPending) return <Cargando />
  if (evento.isError) return <ErrorDeCarga />

  const activa = pestanas.some((p) => p.valor === parametros.get("pestana"))
    ? (parametros.get("pestana") ?? "")
    : (pestanas[0]?.valor ?? "")
  const e = evento.data

  return (
    <div className="grid gap-6">
      <EncabezadoPagina
        titulo={e.nombre}
        escena
        volver={{ href: rutasAdmin.eventos, texto: "Eventos" }}
        descripcion={
          <span className="flex flex-wrap items-center gap-2">
            <CapsulaFecha texto={`${formatearFecha(e.inicio)} – ${formatearFecha(e.fin)}`} />
            {e.lugar}
          </span>
        }
        acciones={
          <Button variant="secondary" onClick={() => setEditando(true)}>
            <Pencil aria-hidden />
            Editar datos
          </Button>
        }
      />
      <InterruptoresEvento
        calificacionHabilitada={e.calificacionHabilitada}
        rankingPublicado={e.rankingPublicado}
        onCambiar={async (cual, valor) => {
          try {
            await interruptor.mutateAsync({ interruptor: cual, valor })
            toast.success("Cambio guardado")
          } catch (causa) {
            toast.error(mensajeDeError(causa))
          }
        }}
      />
      <Tabs
        value={activa}
        onValueChange={(valor) => router.replace(`${ruta}?pestana=${String(valor)}` as never, { scroll: false })}
      >
        <TabsList className="w-full flex-wrap justify-start group-data-horizontal/tabs:h-auto">
          {pestanas.map((p) => (
            <TabsTrigger key={p.valor} value={p.valor} className="h-8 flex-none">
              {p.titulo}
            </TabsTrigger>
          ))}
        </TabsList>
        {pestanas.map((p) => (
          <TabsContent key={p.valor} value={p.valor} className="pt-4">
            {p.contenido}
          </TabsContent>
        ))}
      </Tabs>
      <DialogoFormulario abierto={editando} onCerrar={() => setEditando(false)} titulo="Editar datos del evento">
        <FormEvento
          inicial={aValores(e)}
          textoGuardar="Guardar cambios"
          onGuardar={async (valores) => {
            await actualizar.mutateAsync(valores)
            setEditando(false)
            toast.success("Datos del evento guardados")
          }}
        />
      </DialogoFormulario>
    </div>
  )
}
