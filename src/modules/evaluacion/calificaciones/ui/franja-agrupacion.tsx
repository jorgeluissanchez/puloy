"use client"

import { useState } from "react"
import { IconoCategoria, tintaCategoria, tramaCategoria } from "@/shared/components/icono-categoria"
import { MarcoTinta } from "@/shared/components/marco-tinta"
import { TrazoSubrayado } from "@/shared/components/trazos"
import { generarTrama } from "@/shared/lib/trazos-placa"
import { cn } from "@/shared/lib/utils"
import type { CalificacionAdmin, FranjaAgrupacion as Franja } from "../model/calificacion-admin"
import { formatoTotal, LineaCalificacion } from "./linea-calificacion"

const PLACA_NUMERO = "M6 8 Q30 2 52 5 T94 7 Q98 40 95 70 T92 95 Q60 98 35 96 T5 93 Q2 60 4 35 T6 8 Z"

/** Una agrupación: número en su placa, categoría como acento, promedio en un sello y una fila por jurado. */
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
  const trama = tramaCategoria(grupo.categoria)
  const idCuerpo = `franja-${grupo.id}`
  return (
    <MarcoTinta
      as="li"
      semilla={grupo.id}
      amplitud={0.3}
      altoEstimado={260}
      className="grid gap-2 max-sm:[--marco-margen:6px]"
    >
      <div className="flex items-center gap-2 sm:gap-4">
        <span className="relative isolate grid size-10 shrink-0 place-items-center sm:size-16">
          <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 -z-10 size-full -rotate-3">
            <path d={PLACA_NUMERO} fill={tinta.fondo} stroke="#0D2436" strokeWidth={4} strokeLinejoin="round" />
          </svg>
          <span className="font-titulo text-2xl leading-none tabular-nums sm:text-4xl" style={{ color: tinta.texto }}>
            <span className="sr-only">Orden de salida </span>
            {grupo.orden}
          </span>
        </span>
        <div className="grid min-w-0 flex-1 gap-1.5">
          <h3 className="font-titulo text-institucional text-[1.0625rem] leading-tight text-balance hyphens-none sm:text-2xl">
            {grupo.nombre}
          </h3>
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-institucional inline-flex items-center gap-1.5 rounded-full border-2 border-[#0D2436] bg-white px-2.5 py-0.5 text-sm font-semibold">
              <span className="inline-grid" style={{ color: tinta.fondo }}>
                <IconoCategoria nombre={grupo.categoria} className="size-4" />
              </span>
              {grupo.categoria}
            </span>
            <svg viewBox="0 0 100 28" aria-hidden className="h-4 w-14">
              <path
                d={generarTrama(grupo.id, trama.estilo)}
                fill="none"
                stroke={trama.color}
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
          </span>
        </div>
        <span className="grid shrink-0 justify-items-center gap-1">
          <span className="text-institucional text-xs font-semibold">Promedio</span>
          <span className="text-institucional grid size-12 place-items-center rounded-full border-[2.5px] border-[#0D2436] bg-white shadow-[3px_3px_0_#0D2436] sm:size-[4.5rem]">
            <span className="font-titulo text-lg leading-none tabular-nums sm:text-2xl">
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
          className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full md:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className={cn("size-6 transition-transform motion-reduce:transition-none", abierta && "rotate-180")}
          >
            <path
              d="M5.4 9.2c2.3 1.9 4.4 4 6.6 6.2 2.2-2.4 4.4-4.6 6.8-6.6"
              fill="none"
              stroke="#0D2436"
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <ul
        id={idCuerpo}
        aria-label={`Calificaciones de ${grupo.nombre}`}
        className={cn("md:grid", abierta ? "grid" : "hidden")}
      >
        {calificaciones.map((c) => (
          <li key={c.id} className="grid">
            <TrazoSubrayado variante="bajo" className="text-institucional/20 h-2.5" />
            <LineaCalificacion calificacion={c} onAnular={onAnular} />
          </li>
        ))}
      </ul>
    </MarcoTinta>
  )
}
