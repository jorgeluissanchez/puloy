"use client"

import Link from "next/link"
import { useRef, useState, type ReactNode } from "react"
import { BotonContorno } from "@/shared/components/boton-contorno"
import { EnlaceSello } from "@/shared/components/boton-sello"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { TooltipTinta } from "@/shared/components/tooltip-tinta"
import { cn } from "@/shared/lib/utils"
import { rutasEvaluacion } from "../../rutas"
import type { Avance } from "../../shared/model/avance"
import type { EstadoAgrupacion } from "../../shared/model/estado"

const ESTADO: Record<EstadoAgrupacion, { texto: string; clase: string }> = {
  enviada: { texto: "Calificada", clase: "bg-[#01A934] border-[#0D2436] text-[#0D2436]" },
  pendiente: { texto: "Por calificar", clase: "bg-white border-[#0D2436] text-[#0D2436]" },
  anulada: { texto: "Anulada", clase: "bg-white border-dashed border-[#0D2436]/50 text-[#0D2436]/70" },
  descalificada: { texto: "Descalificada", clase: "bg-white border-[#E10600] text-[#E10600]" },
}

// Geometría en un lienzo de 320 × 172: arco de radio 140 con centro abajo; las cuentas se ubican en %.
const ANCHO = 320
const ALTO = 172
const CX = 160
const CY = 158
const RADIO = 140

interface Cuenta {
  id: string
  nombre: string
  orden: number
  estado: EstadoAgrupacion
}

function Tachon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className="pointer-events-none absolute inset-0 size-full">
      <path d="M3.5 15.8c4.3-4 8.6-7.8 13-11.4" stroke="#E10600" strokeWidth={1.6} strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** Collar de la noche: una cuenta por agrupación en orden de salida; dentro del arco, la cuenta y la acción. */
export function AbanicoAvance({
  eventoId,
  agrupaciones,
  avance,
  acciones,
}: {
  eventoId: string
  agrupaciones: readonly Cuenta[]
  avance: Avance
  acciones?: ReactNode
}) {
  const [hoja, setHoja] = useState<Cuenta | null>(null)
  const tactil = useRef(false)
  const n = agrupaciones.length
  return (
    <figure className="grid gap-2">
      <div className="relative mx-auto w-full max-w-[34rem]" style={{ aspectRatio: `${ANCHO} / ${ALTO}` }}>
        <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden className="absolute inset-0 size-full">
          <path
            d={`M${CX - RADIO} ${CY} A${RADIO} ${RADIO} 0 0 1 ${CX + RADIO} ${CY}`}
            fill="none"
            stroke="#0D2436"
            strokeOpacity={0.25}
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
        </svg>
        <ul aria-label="Agrupaciones de la noche" className="contents">
          {agrupaciones.map((a, i) => {
            const angulo = Math.PI - (Math.PI * (i + 0.5)) / Math.max(n, 1)
            const x = CX + Math.cos(angulo) * RADIO
            const y = CY - Math.sin(angulo) * RADIO
            const e = ESTADO[a.estado]
            const etiqueta = `${a.orden} · ${a.nombre} · ${e.texto}`
            return (
              <li
                key={a.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${(x / ANCHO) * 100}%`, top: `${(y / ALTO) * 100}%` }}
              >
                <TooltipTinta contenido={etiqueta}>
                  <Link
                    href={rutasEvaluacion.agrupacion(eventoId, a.id)}
                    aria-label={etiqueta}
                    onPointerDown={(ev) => (tactil.current = ev.pointerType === "touch")}
                    onClick={(ev) => {
                      if (!tactil.current) return
                      ev.preventDefault()
                      setHoja(a)
                    }}
                    className={cn(
                      "relative grid size-[clamp(1.5rem,7.2vw,2.25rem)] place-items-center rounded-full border-2 font-mono text-[clamp(0.7rem,2.6vw,0.95rem)] font-bold tabular-nums",
                      "focus-visible:outline-institucional transition-transform outline-offset-2 hover:scale-110 focus-visible:outline-3",
                      a.estado === "enviada" && "animate-brotar",
                      e.clase,
                    )}
                    style={{ animationDelay: `${i * 35}ms` }}
                  >
                    <span className={a.estado === "descalificada" ? "line-through decoration-transparent" : undefined}>
                      {a.orden}
                    </span>
                    {a.estado === "descalificada" ? <Tachon /> : null}
                  </Link>
                </TooltipTinta>
              </li>
            )
          })}
        </ul>
        <figcaption className="absolute inset-x-[16%] bottom-0 grid justify-items-center gap-1 text-center">
          <span className="text-institucional text-[clamp(2rem,9vw,2.75rem)] leading-none font-bold tabular-nums">
            {avance.enviadas}
            <span className="text-muted-foreground text-[0.55em] font-semibold"> de {avance.total}</span>
          </span>
          <span className="text-muted-foreground text-sm leading-tight font-medium">agrupaciones calificadas</span>
          {acciones ? <div className="mt-1">{acciones}</div> : null}
        </figcaption>
      </div>
      <ul aria-label="Leyenda" className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
        {(["enviada", "pendiente", "descalificada"] as const).map((estado) => (
          <li key={estado} className="flex items-center gap-1.5">
            <span aria-hidden className={cn("relative size-4 rounded-full border-2", ESTADO[estado].clase)}>
              {estado === "descalificada" ? <Tachon /> : null}
            </span>
            {ESTADO[estado].texto}
          </li>
        ))}
      </ul>
      <DialogoFormulario
        abierto={hoja !== null}
        onCerrar={() => setHoja(null)}
        titulo={hoja ? `${hoja.orden} · ${hoja.nombre}` : ""}
        descripcion={hoja ? ESTADO[hoja.estado].texto : undefined}
      >
        {hoja ? (
          <div className="grid gap-3 px-(--modal-px) pb-(--modal-px)">
            {hoja.estado === "pendiente" ? (
              <EnlaceSello href={rutasEvaluacion.agrupacion(eventoId, hoja.id)}>Calificar</EnlaceSello>
            ) : (
              <Link
                href={rutasEvaluacion.agrupacion(eventoId, hoja.id)}
                className="text-institucional font-semibold underline underline-offset-4"
              >
                Ver detalle
              </Link>
            )}
            <BotonContorno onClick={() => setHoja(null)} className="min-h-14 w-full">
              Cerrar
            </BotonContorno>
          </div>
        ) : null}
      </DialogoFormulario>
    </figure>
  )
}
