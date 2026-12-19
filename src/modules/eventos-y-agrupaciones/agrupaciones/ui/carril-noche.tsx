"use client"

import type { Route } from "next"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { formatearNoche } from "@/shared/lib/fechas"
import { plural } from "@/shared/lib/plural"
import { cn } from "@/shared/lib/utils"
import type { AgrupacionAdmin } from "../model/agrupacion"
import { horaEstimada, posicionAhora } from "../model/programa"
import { PlacaAgrupacion } from "./placa-agrupacion"

interface Props {
  noche: string
  agrupaciones: readonly AgrupacionAdmin[]
  filtro: string
  totalJurados?: number
  ahora: { fecha: string; hora: string }
  visibleEnMovil: boolean
  enlace: (id: string) => Route
  onEditar: (a: AgrupacionAdmin) => void
  onBorrar: (a: AgrupacionAdmin) => void
}

// Regla de tiempo a mano alzada: una línea que tiembla un poco.
const REGLA = "M0 6 C80 3 160 9 250 5 S420 8 500 4 S700 9 800 5 S920 3 1000 6"
// Cada franja mide lo mismo: el nombre cabe en 2–3 renglones sin partir palabras.
const FRANJA = "11rem"

const bordesDe = (el: HTMLElement) => ({
  inicio: el.scrollLeft <= 2,
  fin: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
})

function Flecha({ izquierda, onClick, disabled }: { izquierda?: boolean; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={izquierda ? "Ver agrupaciones anteriores" : "Ver agrupaciones siguientes"}
      className="grid size-12 place-items-center rounded-full bg-white text-[#0D2436] ring-2 ring-[#0D2436] hover:bg-[#FFC603] disabled:cursor-default disabled:bg-white disabled:text-[#0D2436]/40 disabled:ring-[#0D2436]/40 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0D2436] focus-visible:outline-dashed"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className={cn("size-6", izquierda && "-scale-x-100")}
      >
        <path d="M8.6 4.8c2.6 2.2 5 4.6 7.4 7.3-2.4 2.5-4.8 4.8-7.6 7" />
      </svg>
    </button>
  )
}

/** La calle de una noche: Gantt con desplazamiento horizontal en escritorio, riel vertical en móvil. */
export function CarrilNoche({
  noche,
  agrupaciones,
  filtro,
  totalJurados,
  ahora,
  visibleEnMovil,
  enlace,
  onEditar,
  onBorrar,
}: Props) {
  const n = agrupaciones.length
  const ahoraEn = posicionAhora(noche, n, ahora)
  const calle = useRef<HTMLDivElement>(null)
  const [bordes, setBordes] = useState({ inicio: true, fin: false })
  const medir = () => {
    if (calle.current) setBordes(bordesDe(calle.current))
  }

  useEffect(() => {
    const el = calle.current
    if (!el || ahoraEn === null) return
    el.scrollLeft = ahoraEn * el.scrollWidth - el.clientWidth / 2
  }, [ahoraEn])
  useEffect(() => {
    const alMedir = () => {
      if (calle.current) setBordes(bordesDe(calle.current))
    }
    alMedir()
    window.addEventListener("resize", alMedir)
    return () => window.removeEventListener("resize", alMedir)
  }, [])

  const desplazar = (sentido: 1 | -1) =>
    calle.current?.scrollBy({ left: sentido * calle.current.clientWidth * 0.8, behavior: "smooth" })

  return (
    <section
      aria-label={formatearNoche(noche)}
      className={cn("relative isolate min-w-0 gap-3 md:grid", visibleEnMovil ? "grid" : "hidden")}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex flex-1 items-baseline justify-between gap-2">
          <span className="relative inline-flex items-center gap-2 pb-1.5">
            <svg viewBox="0 0 24 24" aria-hidden className="size-[0.9em] shrink-0">
              <path
                d="M15.5 3.2c-4.6.6-7.9 4.8-7.3 9.4.5 4 3.8 7 7.8 7.2-1.4 1-3.2 1.6-5 1.5-5 -.2-8.6-4.6-8.2-9.5.4-4.6 4.5-8.2 9.1-7.9 1.3.1 2.5.5 3.6-.7z"
                fill="#FFC603"
                stroke="#0D2436"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M19.5 4.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"
                fill="#01B1EE"
                stroke="#0D2436"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            </svg>
            <span className="first-letter:uppercase">{formatearNoche(noche)}</span>
            <svg
              viewBox="0 0 200 8"
              preserveAspectRatio="none"
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-2 w-full"
            >
              <path
                d="M2 5.5C40 2.5 80 6.5 120 3.8S180 4.5 198 3"
                fill="none"
                stroke="#FE0405"
                strokeWidth="3"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </span>
          <span className="font-sans text-base text-[#0D2436]">{plural(n, "agrupación", "agrupaciones")}</span>
        </h3>
        {n > 0 ? (
          <div className="hidden gap-2 md:flex">
            <Flecha izquierda disabled={bordes.inicio} onClick={() => desplazar(-1)} />
            <Flecha disabled={bordes.fin} onClick={() => desplazar(1)} />
          </div>
        ) : null}
      </div>
      {n === 0 ? (
        <p className="text-base">Aún no hay agrupaciones esta noche.</p>
      ) : (
        <div
          ref={calle}
          onScroll={medir}
          className="sin-barra min-w-0 md:snap-x md:snap-mandatory md:scroll-px-4 md:overflow-x-auto md:px-4 md:pt-1 md:pb-3 md:[mask-image:linear-gradient(90deg,transparent,#000_1.5rem,#000_calc(100%-1.5rem),transparent)]"
        >
          <div className="relative grid gap-2 md:w-max">
            <div aria-hidden className="hidden md:grid">
              <svg viewBox="0 0 1000 12" preserveAspectRatio="none" className="h-3 w-full">
                <path
                  d={REGLA}
                  fill="none"
                  stroke="#0D2436"
                  strokeWidth={2}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <div className="grid grid-flow-col gap-3" style={{ gridAutoColumns: FRANJA }}>
                {agrupaciones.map((a, i) => (
                  <span key={a.id} className="border-l-2 border-[#0D2436] pl-1 font-mono text-xs font-bold">
                    {horaEstimada(i)}
                  </span>
                ))}
              </div>
            </div>
            <ol
              aria-label={`Orden de salida, ${formatearNoche(noche)}`}
              className="relative grid gap-4 pl-7 md:grid-flow-col md:gap-3 md:pl-0 md:[grid-auto-columns:var(--franja)]"
              style={{ "--franja": FRANJA } as CSSProperties}
            >
              <span aria-hidden className="absolute inset-y-2 left-[0.6rem] w-1 rounded-full bg-[#0D2436] md:hidden" />
              {agrupaciones.map((a, i) => (
                <li key={a.id} className="relative min-w-0 md:snap-start">
                  <span
                    aria-hidden
                    className="absolute top-[1.35rem] -left-[1.55rem] size-4 rounded-full border-[3px] border-[#0D2436] bg-[#FFC603] md:hidden"
                  />
                  <PlacaAgrupacion
                    agrupacion={a}
                    hora={horaEstimada(i)}
                    totalJurados={totalJurados}
                    atenuada={filtro !== "" && a.categoria.id !== filtro}
                    href={enlace(a.id)}
                    onEditar={onEditar}
                    onBorrar={onBorrar}
                  />
                </li>
              ))}
            </ol>
            {ahoraEn === null ? null : (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 hidden md:block"
                style={{ left: `${ahoraEn * 100}%` }}
              >
                <span className="bg-tradicion absolute inset-y-0 w-0.5" />
                <CapaAfiche id="mariposa-03" className="absolute -top-6 -left-4 w-8" />
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
