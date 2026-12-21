"use client"

import { Search } from "lucide-react"
import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { mensajeDeError } from "@/platform/supabase"
import { Confirmar } from "@/shared/components/confirmar"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { BotonSello } from "@/shared/components/boton-sello"
import { EstadoVacio } from "@/shared/components/estado-vacio"
import { Input } from "@/shared/ui/input"
import { RAIZ_JURADOS } from "../../shared/api/keys"
import { crearJurado, eliminarJurado, nuevaContrasena } from "../api/acciones"
import { eventosQuery, fichasJuradosQuery, useAsignarAEvento } from "../api/fichas"
import { JURADOS_REGLAMENTO } from "../model/asignacion"
import type { FichaJurado } from "../model/ficha-jurado"
import { normalizar, type Credenciales as DatosCredenciales } from "../model/jurado"
import { Credenciales } from "../ui/credenciales"
import { DetalleJurado } from "../ui/detalle-jurado"
import { FormJurado } from "../ui/form-jurado"
import { TarjetaCrearJurado, TarjetaJurado } from "../ui/tarjeta-jurado"
import { FichasProgreso } from "@/shared/components/fichas-progreso"

const UMBRAL_BUSQUEDA = 6

export function JuradosPage() {
  const queryClient = useQueryClient()
  const fichas = useQuery(fichasJuradosQuery())
  const eventos = useQuery(eventosQuery())
  const asignar = useAsignarAEvento()
  const [creando, setCreando] = useState(false)
  const [busqueda, setBusqueda] = useState("")
  const [detalle, setDetalle] = useState<FichaJurado | null>(null)
  const [porRestablecer, setPorRestablecer] = useState<FichaJurado | null>(null)
  const [porEliminar, setPorEliminar] = useState<FichaJurado | null>(null)
  const [credenciales, setCredenciales] = useState<DatosCredenciales | null>(null)

  const lista = fichas.data ?? []
  const visibles = busqueda ? lista.filter((f) => normalizar(f.nombre).includes(normalizar(busqueda))) : lista
  const activo = eventos.data?.[0]
  const enActivo = activo ? lista.filter((f) => f.eventos.some((e) => e.id === activo.id)).length : 0

  return (
    <div className="grid gap-6">
      <EncabezadoPagina titulo="Jurados" />
      {fichas.isPending ? <Cargando texto="Llamando al jurado…" /> : null}
      {fichas.isError ? <ErrorDeCarga /> : null}
      {fichas.data ? (
        <>
          {activo ? (
            <p className="text-institucional -mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-base">
              <FichasProgreso
                hechas={enActivo}
                total={JURADOS_REGLAMENTO}
                unidad={`jurados asignados a ${activo.nombre}`}
                relleno="#01A934"
              />
              <span aria-hidden>
                asignados a <strong>{activo.nombre}</strong>
                {enActivo < JURADOS_REGLAMENTO ? ` · faltan ${JURADOS_REGLAMENTO - enActivo}` : " · ¡mesa completa!"}
              </span>
            </p>
          ) : null}
          {lista.length > UMBRAL_BUSQUEDA ? (
            <div className="relative max-w-sm">
              <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
              <Input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre"
                className="pl-9"
                aria-label="Buscar jurado por nombre"
              />
            </div>
          ) : null}
          {lista.length === 0 ? (
            <EstadoVacio
              titulo="Aún no hay jurados"
              texto="La tarima espera a quienes van a escuchar. Crea la primera cuenta."
              accion={<BotonSello onClick={() => setCreando(true)}>Crear jurado</BotonSello>}
            />
          ) : (
            <ul className="grid gap-x-8 gap-y-10 pt-2 sm:grid-cols-2 lg:grid-cols-3 min-[1800px]:grid-cols-4">
              {visibles.map((f) => (
                <li key={f.id}>
                  <TarjetaJurado
                    ficha={f}
                    eventosLibres={(eventos.data ?? []).filter((e) => !f.eventos.some((x) => x.id === e.id))}
                    onVerDetalle={() => setDetalle(f)}
                    onNuevaContrasena={() => setPorRestablecer(f)}
                    onEliminar={() => setPorEliminar(f)}
                    onAsignar={async (eventoId) => {
                      try {
                        await asignar.mutateAsync({ juradoId: f.id, eventoId })
                        toast.success(`${f.nombre} quedó asignado`)
                      } catch (causa) {
                        toast.error(mensajeDeError(causa))
                      }
                    }}
                  />
                </li>
              ))}
              <li>
                <TarjetaCrearJurado onCrear={() => setCreando(true)} />
              </li>
            </ul>
          )}
        </>
      ) : null}
      <DialogoFormulario
        abierto={creando}
        onCerrar={() => setCreando(false)}
        titulo="Nuevo jurado"
        descripcion="Paso 1 de 2 · Su nombre. En el paso 2 verás sus datos de acceso."
      >
        <FormJurado
          existentes={lista.map((f) => f.usuario)}
          onGuardar={async (valores) => {
            const r = await crearJurado(valores)
            if (!r.ok) return r.error
            await queryClient.invalidateQueries({ queryKey: RAIZ_JURADOS })
            setCreando(false)
            setCredenciales(r.credenciales)
            return null
          }}
        />
      </DialogoFormulario>
      <DialogoFormulario abierto={detalle !== null} onCerrar={() => setDetalle(null)} titulo={detalle?.nombre ?? ""}>
        {detalle ? <DetalleJurado ficha={detalle} /> : null}
      </DialogoFormulario>
      <Confirmar
        abierto={porRestablecer !== null}
        titulo={`¿Generar una contraseña nueva para ${porRestablecer?.nombre ?? ""}?`}
        descripcion="La contraseña actual dejará de servir de inmediato. Tendrás que entregarle la nueva."
        confirmar="Generar contraseña"
        onCancelar={() => setPorRestablecer(null)}
        onConfirmar={async () => {
          if (!porRestablecer) return
          const r = await nuevaContrasena(porRestablecer.id)
          setPorRestablecer(null)
          if (r.ok) setCredenciales(r.credenciales)
          else toast.error(r.error)
        }}
      />
      <Confirmar
        abierto={porEliminar !== null}
        titulo={`¿Eliminar a ${porEliminar?.nombre ?? ""}?`}
        descripcion="Se borra su cuenta y ya no podrá entrar. Si ya calificó, no se puede: quítalo del evento."
        confirmar="Eliminar jurado"
        destructivo
        onCancelar={() => setPorEliminar(null)}
        onConfirmar={async () => {
          if (!porEliminar) return
          const { nombre, id } = porEliminar
          const r = await eliminarJurado(id)
          setPorEliminar(null)
          if (!r.ok) {
            toast.error(r.error)
            return
          }
          await queryClient.invalidateQueries({ queryKey: RAIZ_JURADOS })
          toast.success(`${nombre} ya no es jurado`)
        }}
      />
      <DialogoFormulario
        abierto={credenciales !== null}
        onCerrar={() => setCredenciales(null)}
        titulo="Datos de acceso"
        descripcion="Paso 2 de 2 · Cópialos o imprímelos ahora: la contraseña solo se muestra esta vez."
      >
        {credenciales ? <Credenciales credenciales={credenciales} onListo={() => setCredenciales(null)} /> : null}
      </DialogoFormulario>
    </div>
  )
}
