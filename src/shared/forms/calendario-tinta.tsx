"use client"

// oxlint-disable jsx-a11y/prefer-tag-over-role -- rejilla WAI-ARIA sobre CSS grid

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { cn } from "@/shared/lib/utils"
import {
  DIAS_CORTOS,
  esIso,
  etiquetaDia,
  fueraDeLimites,
  mismoMes,
  moverFoco,
  posicionEnRango,
  semanasDelMes,
  sumarMeses,
  tituloMes,
} from "@/shared/lib/calendario"

interface Props {
  valor: string
  hoy: string
  minimo?: string | null
  rango?: { inicio?: string | null; fin?: string | null }
  onElegir: (iso: string) => void
  onBorrar: () => void
  onCerrar: () => void
}

const PLACA_DIA = "M5 8C9 3 31 2 35 6c4 5 3 24-1 28-5 4-25 4-29 0C1 30 1 13 5 8Z"
const CIRCULO_HOY =
  "M20 3.5c9-.4 16.8 6.3 16.4 16.4-.4 9.4-8.4 16.7-17 16.3C10.6 35.8 3.4 28.3 3.7 19.4 4 10 11 3.9 21.5 4.6"

function Flecha({ izquierda, etiqueta, onClick }: { izquierda?: boolean; etiqueta: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      onClick={onClick}
      className="group/flecha grid size-11 place-items-center rounded-full"
    >
      <svg viewBox="0 0 24 24" aria-hidden className={cn("size-6", izquierda && "-scale-x-100")}>
        <path
          d="M8.5 4.5c3 2.6 5.6 4.8 7.6 7.3-2.2 2.6-4.6 5-7.4 7.7"
          fill="none"
          stroke="#0D2436"
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}

function EnlaceDibujado({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="relative min-h-11 px-2 text-base font-bold text-[#0D2436]]">
      {children}
      <svg
        viewBox="0 0 100 6"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-x-2 bottom-1.5 h-1.5 w-[calc(100%-1rem)]"
      >
        <path
          d="M2 4C30 1.5 60 5 98 2.5"
          fill="none"
          stroke="#FE0405"
          strokeWidth={3}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </button>
  )
}

/** Rejilla de días con el patrón grid de WAI-ARIA y los trazos de la app. */
export function CalendarioTinta({ valor, hoy, minimo, rango, onElegir, onBorrar, onCerrar }: Props) {
  const [foco, setFoco] = useState(esIso(valor) ? valor : esIso(minimo) && minimo > hoy ? minimo : hoy)
  const rejilla = useRef<HTMLDivElement>(null)
  useEffect(() => {
    rejilla.current?.querySelector<HTMLButtonElement>(`[data-dia="${foco}"]`)?.focus()
  }, [foco])

  const teclas = (e: KeyboardEvent) => {
    if (e.key === "Escape") return onCerrar()
    const destino = moverFoco(foco, e.key, e.shiftKey)
    if (!destino) return
    e.preventDefault()
    setFoco(destino)
  }

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <Flecha izquierda etiqueta="Mes anterior" onClick={() => setFoco(sumarMeses(foco, -1))} />
        <p aria-live="polite" className="font-titulo text-xl first-letter:uppercase">
          {tituloMes(foco)}
        </p>
        <Flecha etiqueta="Mes siguiente" onClick={() => setFoco(sumarMeses(foco, 1))} />
      </div>
      <div
        ref={rejilla}
        role="grid"
        tabIndex={-1}
        aria-label={tituloMes(foco)}
        onKeyDown={teclas}
        className="grid gap-1"
      >
        <div role="row" className="grid grid-cols-7">
          {DIAS_CORTOS.map((d) => (
            <span role="columnheader" key={d} className="pb-1 text-center text-sm font-semibold text-[#0D2436]">
              {d}
            </span>
          ))}
        </div>
        {semanasDelMes(foco).map((semana) => (
          <div role="row" key={semana[0]} className="grid grid-cols-7">
            {semana.map((dia) => {
              const elegido = dia === valor
              const bloqueado = fueraDeLimites(dia, minimo)
              const enRango = posicionEnRango(dia, rango?.inicio, rango?.fin)
              return (
                <div role="gridcell" key={dia} className="relative text-center" aria-selected={elegido}>
                  {enRango !== "fuera" ? (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-y-1.5 bg-[#FFE27A]",
                        enRango === "inicio"
                          ? "right-0 left-1/2"
                          : enRango === "fin"
                            ? "right-1/2 left-0"
                            : "inset-x-0",
                      )}
                    />
                  ) : null}
                  <button
                    type="button"
                    data-dia={dia}
                    tabIndex={dia === foco ? 0 : -1}
                    disabled={bloqueado}
                    aria-label={etiquetaDia(dia)}
                    aria-current={dia === hoy ? "date" : undefined}
                    onClick={() => onElegir(dia)}
                    className={cn(
                      "group/dia relative isolate mx-auto grid size-11 place-items-center font-sans text-base font-semibold tabular-nums sm:size-10",
                      mismoMes(dia, foco) ? "text-[#0D2436]" : "text-[#1F6F8B]",
                      bloqueado && "cursor-not-allowed line-through decoration-[#FE0405] decoration-2",
                      elegido && "font-black",
                    )}
                  >
                    <svg viewBox="0 0 40 40" aria-hidden className="absolute inset-0 -z-10 size-full">
                      <path
                        d={PLACA_DIA}
                        fill={elegido ? "#FFC603" : "transparent"}
                        stroke={elegido ? "#0D2436" : "transparent"}
                        strokeWidth={2.4}
                        className={cn(
                          !elegido &&
                            !bloqueado &&
                            "group-hover/dia:stroke-[#01B1EE] group-focus-visible/dia:stroke-[#01B1EE]",
                        )}
                      />
                      {dia === hoy ? (
                        <path d={CIRCULO_HOY} fill="none" stroke="#FE0405" strokeWidth={2} strokeLinecap="round" />
                      ) : null}
                    </svg>
                    {Number(dia.slice(8))}
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex justify-between">
        <EnlaceDibujado onClick={() => onElegir(hoy)}>Hoy</EnlaceDibujado>
        <EnlaceDibujado onClick={onBorrar}>Borrar</EnlaceDibujado>
      </div>
    </div>
  )
}
