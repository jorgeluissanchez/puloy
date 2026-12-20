import Link from "next/link"
import { ViewTransition } from "react"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { IconoCategoria, tintaCategoria, tramaCategoria } from "@/shared/components/icono-categoria"
import { MarcoTinta } from "@/shared/components/marco-tinta"
import { formatearNoche } from "@/shared/lib/fechas"
import { generarTrama } from "@/shared/lib/trazos-placa"
import { cn } from "@/shared/lib/utils"
import { rutasEvaluacion } from "../../rutas"
import type { EstadoAgrupacion } from "../../shared/model/estado"
import { InsigniaEstado } from "../../shared/ui/insignia-estado"
import type { AgrupacionDelJurado, Seccion } from "../model/orden"

const PUNTO: Record<EstadoAgrupacion, string> = {
  enviada: "#01A934",
  pendiente: "#FFFFFF",
  anulada: "#FFFFFF",
  descalificada: "#E10600",
}

export function Luna() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-6 shrink-0 -rotate-12">
      <path
        d="M15.8 3.6c-4.6.6-7.9 4.7-7.4 9.4.5 4.4 4.4 7.6 8.8 7.3-1.5 1-3.3 1.4-5.2 1.2C7.2 21 3.6 16.8 4 12 4.4 7 8.8 3.3 13.8 3.4c.7 0 1.4.1 2 .2Z"
        fill="#FFC603"
        stroke="#0D2436"
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Flecha() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-6 shrink-0">
      <path
        d="M9.2 5.4c2.6 2.1 4.8 4.3 6.6 6.7-1.9 2.3-4.1 4.5-6.5 6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Placa({
  eventoId,
  agrupacion: a,
  detalle,
}: {
  eventoId: string
  agrupacion: AgrupacionDelJurado
  detalle: "categoria" | "noche"
}) {
  const tinta = tintaCategoria(a.categoria.nombre)
  const trama = tramaCategoria(a.categoria.nombre)
  const calificada = a.estado === "enviada"
  const descalificada = a.estado === "descalificada"
  return (
    <MarcoTinta
      semilla={a.id}
      amplitud={0.35}
      altoEstimado={120}
      relleno={calificada ? tinta.fondo : "#FFFFFF"}
      color={descalificada ? "#E10600" : "#0D2436"}
      decoracion={
        calificada ? null : (
          <path
            d={generarTrama(a.id, descalificada ? "diagonales" : trama.estilo, 6, 20)}
            fill="none"
            stroke={descalificada ? "#E10600" : trama.color}
            strokeWidth={2.2}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        )
      }
      className="flex min-h-20 items-center gap-3 transition-transform duration-200 hover:-rotate-[0.6deg] motion-reduce:transition-none max-sm:[--marco-margen:10px]"
      style={{ color: calificada ? tinta.texto : "#0D2436" }}
    >
      <span className="font-titulo w-10 shrink-0 text-center text-3xl leading-none tabular-nums">{a.orden}</span>
      <span className="grid min-w-0 flex-1 gap-1">
        <ViewTransition name={`agrupacion-${a.id}`} share="morph" default="none">
          <h3
            className={cn(
              "font-sans text-lg leading-tight font-bold text-balance sm:text-xl",
              descalificada && "decoration-[#E10600] line-through decoration-2",
            )}
          >
            <Link
              href={rutasEvaluacion.agrupacion(eventoId, a.id)}
              className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
            >
              {a.nombre}
            </Link>
          </h3>
        </ViewTransition>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
          <span className="inline-flex items-center gap-1 first-letter:uppercase">
            <IconoCategoria nombre={a.categoria.nombre} className="size-4" />
            {detalle === "categoria" ? a.categoria.nombre : formatearNoche(a.noche)}
          </span>
          <InsigniaEstado estado={a.estado} />
        </span>
      </span>
      <Flecha />
    </MarcoTinta>
  )
}

/** La noche como un riel de tinta: cada agrupación es una placa en orden de salida; la próxima lleva una mariposa. */
export function ListaAgrupaciones({
  eventoId,
  secciones,
  detalle,
  siguienteId,
}: {
  eventoId: string
  secciones: Seccion[]
  detalle: "categoria" | "noche"
  siguienteId?: string
}) {
  return (
    <div className="grid gap-8">
      {secciones.map((seccion) => (
        <section key={seccion.clave} aria-labelledby={`seccion-${seccion.clave}`} className="grid gap-3">
          <h2
            id={`seccion-${seccion.clave}`}
            className="font-titulo text-institucional flex items-center gap-2 text-2xl first-letter:uppercase"
          >
            {detalle === "categoria" ? <Luna /> : null}
            <span className="first-letter:uppercase">{seccion.titulo}</span>
            <span className="text-xl">({seccion.agrupaciones.length})</span>
          </h2>
          <ol className="relative grid gap-3 pl-9 lg:grid-cols-2 lg:gap-4 lg:pl-0 2xl:grid-cols-3">
            <svg
              viewBox="0 0 10 100"
              preserveAspectRatio="none"
              aria-hidden
              className="pointer-events-none absolute top-6 bottom-6 left-2 h-[calc(100%-3rem)] w-3 lg:hidden"
            >
              <path
                d="M5 0C3.8 20 6.2 40 4.6 60S5.8 85 5 100"
                fill="none"
                stroke="#0D2436"
                strokeWidth={2.4}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {seccion.agrupaciones.map((a) => (
              <li key={a.id} className="relative grid">
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-1/2 -left-[1.95rem] size-4 -translate-y-1/2 rounded-full border-[2.5px] lg:hidden",
                    a.estado === "descalificada" ? "border-[#E10600]" : "border-[#0D2436]",
                  )}
                  style={{ background: PUNTO[a.estado] }}
                />
                {a.id === siguienteId ? (
                  <CapaAfiche
                    id="mariposa-05"
                    className="absolute top-1/2 -left-[2.6rem] z-10 w-8 -translate-y-[85%] -rotate-12 lg:-top-3 lg:-left-2 lg:translate-y-0"
                  />
                ) : null}
                <Placa eventoId={eventoId} agrupacion={a} detalle={detalle} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
