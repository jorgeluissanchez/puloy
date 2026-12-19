"use client"

import { useId, type ReactNode } from "react"
import { TrazoSubrayado } from "@/shared/components/trazos"
import { cn } from "@/shared/lib/utils"
import { useFieldContext } from "./contextos"
import { aMensajes } from "./errores"

export interface PropsCampo {
  etiqueta: string
  descripcion?: ReactNode
  placeholder?: string
}

export function useEstadoCampo<T>() {
  const campo = useFieldContext<T>()
  const errores = aMensajes(campo.state.meta.errors)
  const invalido = (campo.state.meta.isTouched || campo.form.state.submissionAttempts > 0) && errores.length > 0
  const id = `${useId()}-${campo.name}`
  return { campo, errores, invalido, id }
}

export const CLASE_CONTROL =
  "text-institucional placeholder:text-muted-foreground/80 w-full bg-transparent text-lg font-semibold outline-none disabled:cursor-not-allowed"

/** La misma voz de CampoRotulado para cualquier control: etiqueta rotulada y línea a mano que se dibuja al enfocar. */
export function Rotulado(props: {
  id: string
  etiqueta: string
  descripcion?: ReactNode | undefined
  invalido: boolean
  errores: Array<{ message: string }>
  extra?: ReactNode
  /** Sin la línea ondulada: para controles que ya dibujan sus renglones. */
  sinTrazo?: boolean
  children: ReactNode
}) {
  return (
    <div className="group/rotulado grid gap-0.5" data-invalido={props.invalido || undefined}>
      <label htmlFor={props.id} className="text-institucional text-lg leading-tight font-semibold">
        {props.etiqueta}
      </label>
      <div className="relative flex items-end">{props.children}</div>
      <div className={cn("relative -mt-1 h-3.5", props.sinTrazo && "hidden")}>
        <TrazoSubrayado className="absolute inset-0 text-[#0D2436]/35" />
        <TrazoSubrayado
          className={cn("trazo-enfoque text-tradicion absolute inset-0", props.invalido && "trazo-vibra trazo-lleno")}
        />
      </div>
      <div className="flex items-start justify-between gap-3 empty:hidden">
        <div className="grid">
          {props.descripcion && !props.invalido ? <p className="text-base">{props.descripcion}</p> : null}
          {props.invalido ? (
            <p id={`${props.id}-error`} className="font-titulo text-tradicion text-base tracking-wide">
              {props.errores[0]?.message}
            </p>
          ) : null}
        </div>
        {props.extra ? <div className="ml-auto">{props.extra}</div> : null}
      </div>
    </div>
  )
}
