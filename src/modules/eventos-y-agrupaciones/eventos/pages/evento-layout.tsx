"use client"

import type { CSSProperties } from "react"
import { TINTAS } from "@/shared/marca/afiche"
import { BotonContorno, BotonVolver, IconoRotulador } from "@/shared/components/boton-contorno"
import type { Route } from "next"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState, ViewTransition, type ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { CalendarDays, MapPin } from "lucide-react"

import { EnlacePrecargado, type ConsultaPrecargable } from "@/shared/components/enlace-precargado"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { BotonMenuPuntos } from "@/shared/components/boton-menu-puntos"
import { Confirmar } from "@/shared/components/confirmar"
import { ItemTinta, MenuTinta } from "@/shared/components/menu-tinta"
import { mensajeDeError } from "@/platform/supabase"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { TrazoPildora, TrazoSubrayado } from "@/shared/components/trazos"
import { formatearRangoCorto } from "@/shared/lib/fechas"
import { cn } from "@/shared/lib/utils"
import { useHoy } from "@/shared/lib/use-hoy"
import { rutasAdmin } from "../../rutas"
import { useActualizarEvento, useEliminarEvento, useGuardarImagenEvento } from "../api/mutations"
import { eventoQuery } from "../api/queries"
import { cuentaRegresiva } from "../model/cuenta-regresiva"
import { aValores } from "../model/evento"
import { FormEvento } from "../ui/form-evento"

export interface SeccionEvento {
  href: Route
  titulo: string
  icono: ReactNode
  contador?: ReactNode
  consultas?: () => readonly ConsultaPrecargable[]
}

/** Marco del evento: cabecera, navegación entre sus pantallas (lateral en escritorio) y la pantalla activa. */
export function EventoLayout({
  eventoId,
  secciones,
  children,
}: {
  eventoId: string
  secciones: readonly SeccionEvento[]
  children: ReactNode
}) {
  const ruta = usePathname()
  const [editando, setEditando] = useState(false)
  const hoy = useHoy()
  const evento = useQuery(eventoQuery(eventoId))
  const actualizar = useActualizarEvento(eventoId)
  const guardarImagen = useGuardarImagenEvento()
  const eliminar = useEliminarEvento()
  const router = useRouter()
  const [eliminando, setEliminando] = useState(false)
  const { centinela, cabecera, marco, compacta } = useCabeceraCompacta(evento.isSuccess)

  // Los hijos se montan siempre (ocultos mientras tanto): Next valida la navegación instantánea del segmento.
  if (!evento.isSuccess)
    return (
      <>
        {evento.isPending ? <Cargando texto="Abriendo el evento…" /> : <ErrorDeCarga />}
        <div hidden>{children}</div>
      </>
    )
  const e = evento.data
  const activa = secciones.findLast((s) => ruta === s.href || ruta.startsWith(`${s.href}/`))?.href

  return (
    <div ref={marco} className="grid grid-cols-[minmax(0,1fr)] gap-5 [overflow-anchor:none]">
      <div ref={centinela} aria-hidden className="pointer-events-none -mb-5 h-0" />
      <header
        ref={cabecera}
        data-compacta={compacta || undefined}
        className="cabecera-evento sticky top-0 z-30 -mx-4 grid gap-2 bg-white px-4 pt-[env(safe-area-inset-top)] sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10"
      >
        <div
          className={cn(
            "flex flex-wrap items-start justify-between gap-3",
            compacta && "flex-nowrap items-center py-2",
          )}
        >
          <div className="grid min-w-0 gap-1">
            <ViewTransition name={`evento-${e.id}`} share="morph" default="none">
              <h1
                className={cn(
                  "relative inline-block max-w-full pb-2 leading-none transition-[font-size] duration-300 motion-reduce:transition-none",
                  compacta && "font-titulo text-h3 truncate pb-1",
                )}
              >
                {e.nombre}
                <TrazoSubrayado className="text-tradicion absolute inset-x-0 bottom-0 h-2.5" />
              </h1>
            </ViewTransition>
            <p hidden={compacta} className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-4" aria-hidden />
                {formatearRangoCorto(e.inicio, e.fin)}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-4" aria-hidden />
                {e.lugar}
              </span>
              {hoy ? (
                <span className="text-tradicion font-semibold">{cuentaRegresiva(e.inicio, e.fin, hoy)}</span>
              ) : null}
            </p>
          </div>
          <div className={cn("flex flex-wrap gap-2 sm:mt-1", compacta && "cabecera-compacta-botones sm:mt-0")}>
            {ruta === activa ? <BotonVolver href={rutasAdmin.eventos} destino="Eventos" /> : null}
            <BotonContorno icono={<IconoRotulador />} onClick={() => setEditando(true)}>
              Editar datos
            </BotonContorno>
            <MenuTinta disparador={<BotonMenuPuntos aria-label={`Acciones de ${e.nombre}`} />}>
              <ItemTinta icono="borrar" destructivo onClick={() => setEliminando(true)}>
                Eliminar evento
              </ItemTinta>
            </MenuTinta>
          </div>
        </div>
        {compacta ? (
          <TrazoSubrayado variante="bajo" className="text-institucional absolute inset-x-0 -bottom-2 h-3" />
        ) : null}
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
        <nav
          aria-label="Secciones del evento"
          className="sticky top-(--alto-cabecera) z-20 -mx-4 overflow-x-auto bg-white px-4 py-1.5 [scrollbar-width:none] lg:top-[calc(var(--alto-cabecera)+1.5rem)] lg:mx-0 lg:max-h-[calc(100dvh-var(--alto-cabecera)-8rem)] lg:self-start lg:overflow-y-auto lg:bg-transparent lg:p-0 [&::-webkit-scrollbar]:hidden"
        >
          <ul className="flex gap-1 lg:grid">
            {secciones.map((s, i) => {
              const actual = s.href === activa
              return (
                <li key={s.href}>
                  <EnlacePrecargado
                    href={s.href}
                    consultas={s.consultas}
                    aria-current={actual ? "page" : undefined}
                    className={cn(
                      "group/item relative isolate flex min-h-12 data-[pendiente]:animate-pulse items-center gap-2 rounded-lg px-3 py-2 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors lg:whitespace-normal",
                      actual ? "text-institucional font-bold" : "text-foreground",
                    )}
                  >
                    {actual ? (
                      <span aria-hidden className="absolute inset-0 -z-10">
                        <TrazoPildora className="text-alegria" />
                      </span>
                    ) : null}
                    <span
                      aria-hidden
                      className="shrink-0 transition-transform duration-200 group-hover/item:-rotate-12 group-focus-visible/item:-rotate-12 motion-reduce:transition-none [&_svg]:size-4"
                    >
                      {s.icono}
                    </span>
                    <span className="relative">
                      {s.titulo}
                      {actual ? null : (
                        <svg
                          aria-hidden
                          viewBox="0 0 100 6"
                          preserveAspectRatio="none"
                          className="subrayado-hover absolute inset-x-0 -bottom-1.5 h-1.5 w-full"
                        >
                          <path
                            d="M2 4C30 1.5 60 5 98 2.5"
                            pathLength="1"
                            fill="none"
                            stroke="#FFC603"
                            strokeWidth="4"
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                          />
                        </svg>
                      )}
                    </span>
                    <span
                      className="inline-flex shrink-0"
                      style={
                        {
                          "--contador-fondo": actual ? "#0D2436" : TINTAS[i % TINTAS.length]?.fondo,
                          "--contador-texto": actual ? "#FFFFFF" : TINTAS[i % TINTAS.length]?.texto,
                        } as CSSProperties
                      }
                    >
                      {s.contador}
                    </span>
                  </EnlacePrecargado>
                </li>
              )
            })}
          </ul>
        </nav>
        <div data-pantalla-evento className="min-w-0 [&_[id]]:scroll-mt-[calc(var(--alto-cabecera)+5rem)]">
          {children}
        </div>
      </div>

      <DialogoFormulario abierto={editando} onCerrar={() => setEditando(false)} titulo="Editar datos del evento">
        <FormEvento
          inicial={aValores(e)}
          imagenInicial={e.imagenUrl}
          textoGuardar="Guardar cambios"
          onGuardar={async (valores, imagen) => {
            await actualizar.mutateAsync(valores)
            if (imagen) await guardarImagen.mutateAsync({ id: e.id, cambio: imagen })
            setEditando(false)
            toast.success("Datos del evento guardados")
          }}
        />
      </DialogoFormulario>
      <Confirmar
        abierto={eliminando}
        titulo={`¿Eliminar ${e.nombre}?`}
        descripcion="Se borran sus categorías, agrupaciones y jurados asignados. No se puede deshacer."
        confirmar="Eliminar evento"
        destructivo
        onCancelar={() => setEliminando(false)}
        onConfirmar={async () => {
          try {
            await eliminar.mutateAsync(e.id)
            setEliminando(false)
            router.replace(rutasAdmin.eventos)
            toast.success(`${e.nombre} se eliminó`)
          } catch (causa) {
            setEliminando(false)
            toast.error(mensajeDeError(causa))
          }
        }}
      />
    </div>
  )
}

/** Cabecera que se compacta al bajar: un centinela con IntersectionObserver y su alto en --alto-cabecera. */
function useCabeceraCompacta(listo: boolean) {
  const centinela = useRef<HTMLDivElement>(null)
  const cabecera = useRef<HTMLElement>(null)
  const marco = useRef<HTMLDivElement>(null)
  const [compacta, setCompacta] = useState(false)
  useEffect(() => {
    if (!listo || !centinela.current) return
    const io = new IntersectionObserver(([e]) => setCompacta(!e?.isIntersecting), { rootMargin: "-8px 0px 0px 0px" })
    io.observe(centinela.current)
    return () => io.disconnect()
  }, [listo])
  useEffect(() => {
    if (!listo || !cabecera.current || !marco.current) return
    const destino = marco.current
    let altoAbierta = 0
    // Al compactarse se devuelve abajo el alto perdido: el documento no encoge y el scroll no rebota.
    const ro = new ResizeObserver(([e]) => {
      const alto = Math.round(e?.borderBoxSize[0]?.blockSize ?? 0)
      const abierta = !(e?.target as HTMLElement | undefined)?.dataset.compacta
      if (abierta) altoAbierta = alto
      destino.style.setProperty("--alto-cabecera", `${alto}px`)
      destino.style.paddingBottom = abierta ? "" : `${Math.max(0, altoAbierta - alto)}px`
    })
    ro.observe(cabecera.current)
    return () => ro.disconnect()
  }, [listo])
  return { centinela, cabecera, marco, compacta }
}
