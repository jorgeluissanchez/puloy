"use client"

import { ChevronDown } from "lucide-react"
import { useState } from "react"
import { ContornoMano } from "@/shared/components/contorno-mano"
import { IconoCategoria, tintaCategoria } from "@/shared/components/icono-categoria"
import { cn } from "@/shared/lib/utils"
import type { CalificacionAdmin, FranjaAgrupacion as Franja } from "../model/calificacion-admin"
import { formatoTotal, LineaCalificacion } from "./linea-calificacion"

const PLACA_NUMERO = "M6 8 Q30 2 52 5 T94 7 Q98 40 95 70 T92 95 Q60 98 35 96 T5 93 Q2 60 4 35 T6 8 Z"
const ROSETA = Array.from({ length: 32 }, (_, i) => {
  const a = (Math.PI * i) / 16
  const r = i % 2 ? 44 : 49
  return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`
}).join("")

/** Franja de una agrupación: número en placa, categoría con su ícono, promedio en roseta y una línea por jurado. */
export function FranjaAgrupacion({
  franja,
  abiertaInicial,
  onAnular,
}: {
  franja: Franja
  abiertaInicial: boolean
  onAnular: (c: CalificacionAdmin) => void
}) {
  const [abierta, setAbierta] = useState(abiertaInicial)
  const { grupo, calificaciones, promedio } = franja
  const tinta = tintaCategoria(grupo.categoria)
  const idCuerpo = `franja-${grupo.id}`
  return (
    <li className="relative isolate">
      <ContornoMano color={tinta.fondo} semilla={grupo.id} />
      <div className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
        <span className="relative isolate grid size-14 shrink-0 place-items-center sm:size-16">
          <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 -z-10 size-full -rotate-3">
            <path d={PLACA_NUMERO} fill={tinta.fondo} />
          </svg>
          <span className="font-titulo text-4xl leading-none tabular-nums sm:text-5xl" style={{ color: tinta.texto }}>
            <span className="sr-only">Orden de salida </span>
            {grupo.orden}
          </span>
        </span>
        <div className="grid min-w-0 flex-1 gap-1">
          <h3 className="truncate">{grupo.nombre}</h3>
          <span
            className="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold"
            style={{ backgroundColor: tinta.fondo, color: tinta.texto }}
          >
            <IconoCategoria nombre={grupo.categoria} className="size-4" />
            {grupo.categoria}
          </span>
        </div>
        <span className="relative isolate grid size-20 shrink-0 place-items-center sm:size-24">
          <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 -z-10 size-full rotate-6">
            <polygon points={ROSETA} fill={tinta.fondo} />
            <circle cx={50} cy={50} r={36} fill="none" stroke={tinta.texto} strokeOpacity={0.5} strokeDasharray="3 3" />
          </svg>
          <span className="grid justify-items-center leading-none" style={{ color: tinta.texto }}>
            <span className="text-[0.6rem] font-bold tracking-wider uppercase">Promedio</span>
            <span className="font-titulo text-lg tabular-nums sm:text-xl">
              {promedio === null ? "—" : formatoTotal.format(promedio)}
            </span>
          </span>
        </span>
        <button
          type="button"
          aria-expanded={abierta}
          aria-controls={idCuerpo}
          aria-label={`${abierta ? "Ocultar" : "Mostrar"} calificaciones de ${grupo.nombre}`}
          onClick={() => setAbierta(!abierta)}
          className="hover:bg-muted grid size-12 shrink-0 place-items-center rounded-full md:hidden"
        >
          <ChevronDown aria-hidden className={cn("size-5 transition-transform", abierta && "rotate-180")} />
        </button>
      </div>
      <ul
        id={idCuerpo}
        aria-label={`Calificaciones de ${grupo.nombre}`}
        className={cn("mx-3 border-t-2 border-dashed border-[#102335]/20 sm:mx-4 md:grid", abierta ? "grid" : "hidden")}
      >
        {calificaciones.map((c) => (
          <LineaCalificacion key={c.id} calificacion={c} onAnular={onAnular} />
        ))}
      </ul>
    </li>
  )
}
