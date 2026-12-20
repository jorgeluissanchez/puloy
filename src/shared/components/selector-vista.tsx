"use client"

import { useId, type ReactNode } from "react"
import { generarPlaca } from "@/shared/lib/trazos-placa"
import { cn } from "@/shared/lib/utils"
import { TrazoSubrayado } from "./trazos"

interface Props<T extends string> {
  etiqueta: string
  opciones: ReadonlyArray<{ valor: T; texto: string; icono?: ReactNode }>
  valor: T
  onCambiar: (valor: T) => void
}

/** Conmutador de vista a rotulador: radios nativos (flechas del teclado) y un sello que se desliza a la opción activa. */
export function SelectorVista<T extends string>({ etiqueta, opciones, valor, onCambiar }: Props<T>) {
  const nombre = useId()
  const indice = Math.max(
    0,
    opciones.findIndex((o) => o.valor === valor),
  )
  const contorno = generarPlaca(`vista-${etiqueta}`, 0.5).silueta
  const sello = generarPlaca(`sello-${etiqueta}`, 0.6).silueta
  return (
    <div
      role="radiogroup"
      aria-label={etiqueta}
      className="relative isolate grid w-fit p-1.5"
      style={{ gridTemplateColumns: `repeat(${opciones.length}, minmax(0, 1fr))` }}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 size-full"
      >
        <path
          d={contorno}
          fill="#FFFFFF"
          stroke="#0D2436"
          strokeWidth={2.4}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-1.5 left-1.5 -z-10 transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{
          width: `calc((100% - 0.75rem) / ${opciones.length})`,
          transform: `translateX(${indice * 100}%) rotate(-2deg)`,
        }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="size-full overflow-visible drop-shadow-[2px_2px_0_#0D2436]"
        >
          <path
            d={sello}
            fill="#FFC603"
            stroke="#0D2436"
            strokeWidth={2.6}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </span>
      {opciones.map((opcion) => {
        const activa = opcion.valor === valor
        return (
          <label
            key={opcion.valor}
            className={cn(
              "group/item text-institucional relative inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 px-4 text-base font-bold whitespace-nowrap select-none",
              "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-[#0D2436]",
            )}
          >
            <input
              type="radio"
              name={nombre}
              value={opcion.valor}
              checked={activa}
              onChange={() => onCambiar(opcion.valor)}
              className="sr-only"
            />
            {opcion.icono}
            <span className="relative">
              {opcion.texto}
              {activa ? null : (
                <TrazoSubrayado className="subrayado-hover text-tradicion absolute inset-x-0 -bottom-1.5 h-1.5" />
              )}
            </span>
          </label>
        )
      })}
    </div>
  )
}
