"use client"

import type { CSSProperties } from "react"
import { aMensajes, useFieldContext } from "@/shared/forms"
import { generarPlaca } from "@/shared/lib/trazos-placa"
import { cn } from "@/shared/lib/utils"
import { NOTA_MAXIMA, NOTA_MINIMA, type Criterio } from "../model/puntaje"

const valores = Array.from({ length: NOTA_MAXIMA - NOTA_MINIMA + 1 }, (_, i) => i + NOTA_MINIMA)

/** Escala viva: bajas en azul, medias en amarillo, altas en verde y el 9 en rojo de fiesta. */
export function colorNota(nota: number) {
  if (nota <= 3) return { fondo: "#01B1EE", texto: "#0D2436" }
  if (nota <= 6) return { fondo: "#FFC603", texto: "#0D2436" }
  if (nota <= 8) return { fondo: "#01A934", texto: "#0D2436" }
  return { fondo: "#E10600", texto: "#FFFFFF" }
}

const CONFETI = ["#E10600", "#FFC603", "#01B1EE", "#01A934", "#E10600", "#01B1EE"]

/** Diez placas 0–9 grandes para el pulgar. Radios nativos: accesibles, con flechas y fáciles de probar. */
export function SelectorNota({
  criterio,
  numero,
  total,
  onElegida,
}: {
  criterio: Criterio
  numero: number
  total: number
  onElegida?: () => void
}) {
  const campo = useFieldContext<number | null>()
  const errores = aMensajes(campo.state.meta.errors)
  const invalido = campo.form.state.submissionAttempts > 0 && errores.length > 0
  const elegida = campo.state.value

  return (
    <fieldset className="grid gap-5" aria-invalid={invalido}>
      <legend className="sr-only">{criterio.nombre}</legend>
      <div className="grid gap-2" aria-hidden>
        <span className="text-institucional flex items-center gap-2 text-base font-bold">
          <span className="font-titulo text-tradicion text-2xl">
            {numero} de {total}
          </span>
          · vale {criterio.peso} %
        </span>
        <span className="font-titulo text-institucional text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.05] text-balance">
          {criterio.nombre}
        </span>
      </div>
      {criterio.descripcion ? (
        <p className="text-institucional max-w-prose text-lg leading-snug">{criterio.descripcion}</p>
      ) : null}
      <div role="radiogroup" aria-label={criterio.nombre} className="grid grid-cols-5 gap-2.5 sm:gap-3">
        {valores.map((valor) => {
          const marcado = elegida === valor
          const color = colorNota(valor)
          const placa = generarPlaca(`nota-${valor}`, 0.6)
          return (
            <label
              key={valor}
              className={cn(
                "group/nota relative isolate grid h-16 scroll-mt-24 scroll-mb-40 cursor-pointer place-items-center text-3xl font-black tabular-nums select-none sm:h-20 lg:h-24 lg:text-4xl",
                "transition-transform duration-150 active:scale-95 motion-reduce:transition-none",
                "has-[:focus-visible]:outline-institucional has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-dashed",
                marcado && "nota-sellada z-10",
              )}
              style={{ color: marcado ? color.texto : "#0D2436" } as CSSProperties}
            >
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 size-full"
              >
                <path d={placa.silueta} fill={marcado ? color.fondo : "#FFFFFF"} />
                {marcado ? null : <path d={placa.silueta} fill={color.fondo} opacity={0.18} />}
                <path
                  d={placa.silueta}
                  fill="none"
                  stroke="#0D2436"
                  strokeWidth={marcado ? 3.4 : 2.4}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <input
                type="radio"
                className="sr-only"
                name={campo.name}
                value={valor}
                checked={marcado}
                onChange={() => {
                  campo.handleChange(valor)
                  onElegida?.()
                }}
              />
              {valor}
              {marcado ? (
                <span aria-hidden className="pointer-events-none absolute inset-0">
                  {CONFETI.map((c, i) => (
                    <span
                      // oxlint-disable-next-line react/no-array-index-key -- piezas fijas
                      key={i}
                      className="confeti-pieza absolute top-1/2 left-1/2 size-2 rounded-[2px]"
                      style={
                        {
                          background: c,
                          "--dx": `${Math.cos((i / CONFETI.length) * 2 * Math.PI) * 46}px`,
                          "--dy": `${Math.sin((i / CONFETI.length) * 2 * Math.PI) * 46}px`,
                        } as CSSProperties
                      }
                    />
                  ))}
                </span>
              ) : null}
            </label>
          )
        })}
      </div>
      {invalido ? <p className="font-titulo text-tradicion text-base tracking-wide">{errores[0]?.message}</p> : null}
    </fieldset>
  )
}
