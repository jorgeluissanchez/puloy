"use client"

import { useId } from "react"
import type { ReactNode } from "react"
import { useFieldContext } from "./contextos"

interface PropsCampo {
  etiqueta: string
  descripcion?: ReactNode
}

/** Sí/No dibujado a mano: caja de tinta y un chulito que se traza al marcar. */
export function CampoInterruptor({ etiqueta, descripcion }: PropsCampo) {
  const campo = useFieldContext<boolean>()
  const id = `${useId()}-${campo.name}`
  const marcado = campo.state.value
  return (
    <div className="flex items-start gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={marcado}
        onClick={() => campo.handleChange(!marcado)}
        className="focus-visible:outline-institucional grid size-12 shrink-0 place-items-center rounded-lg outline-offset-2 focus-visible:outline-3 focus-visible:outline-dashed"
      >
        <svg viewBox="0 0 32 32" aria-hidden className="size-9">
          <path
            d="M5 6.2c7.3-.8 14.6-.7 21.8.2.6 6.6.5 13.2-.2 19.6-7.2.6-14.4.5-21.5-.2-.7-6.5-.7-13 0-19.6Z"
            fill={marcado ? "#FFC603" : "#FFFFFF"}
            stroke="#0D2436"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          {marcado ? (
            <path
              className="hilo-dibujar"
              pathLength={400}
              d="M9.4 16.6c2 1.4 3.6 3.2 5 5.2 2.6-5 5.8-9.2 9.6-12.6"
              fill="none"
              stroke="#0D2436"
              strokeWidth={3}
              strokeLinecap="round"
            />
          ) : null}
        </svg>
      </button>
      <div className="grid gap-1 pt-2.5">
        <label htmlFor={id} className="text-institucional cursor-pointer text-lg font-semibold">
          {etiqueta}
        </label>
        {descripcion ? <p className="text-base">{descripcion}</p> : null}
      </div>
    </div>
  )
}
