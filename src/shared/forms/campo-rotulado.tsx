"use client"

import { Eye, EyeOff } from "lucide-react"
import { type ReactNode, useId, useState } from "react"
import { TrazoChulito, TrazoSubrayado } from "@/shared/components/trazos"
import { cn } from "@/shared/lib/utils"
import { useFieldContext } from "./contextos"
import { aMensajes } from "./errores"

const COLORES = { rojo: "text-tradicion", azul: "text-rio" }

interface Props {
  /** Color del trazo al enfocar: rojo o azul del afiche. */
  color?: keyof typeof COLORES
  etiqueta: string
  placeholder?: string
  tipo?: "text" | "password" | "email" | "tel"
  descripcion?: ReactNode
  autoComplete?: string
}

/**
 * Campo con la voz del afiche: sin caja, etiqueta rotulada y línea de rotulador que se dibuja de izquierda a derecha al enfocar.
 * Error escrito a mano en rojo (el trazo vibra una vez); válido con un chulito dibujado.
 */
export function CampoRotulado({
  etiqueta,
  placeholder,
  tipo = "text",
  color = "rojo",
  autoComplete,
  descripcion,
}: Props) {
  const campo = useFieldContext<string>()
  const errores = aMensajes(campo.state.meta.errors)
  const invalido = (campo.state.meta.isTouched || campo.form.state.submissionAttempts > 0) && errores.length > 0
  const valido = campo.state.meta.isTouched && !invalido && campo.state.value.trim() !== ""
  const [visible, setVisible] = useState(false)
  const id = `${useId()}-${campo.name}`
  const idError = `${id}-error`

  return (
    <div className="group/rotulado grid gap-0.5" data-invalido={invalido || undefined}>
      <label htmlFor={id} className="text-institucional mb-1 text-lg font-semibold">
        {etiqueta}
      </label>
      <div className="relative flex items-end">
        <input
          id={id}
          name={campo.name}
          type={tipo === "password" ? (visible ? "text" : "password") : tipo}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={campo.state.value}
          onBlur={campo.handleBlur}
          onChange={(e) => campo.handleChange(e.target.value)}
          aria-invalid={invalido}
          aria-describedby={invalido ? idError : undefined}
          className={cn(
            "text-institucional placeholder:text-muted-foreground/80 h-12 w-full bg-transparent pr-10 text-lg font-semibold outline-none",
            invalido ? "caret-tradicion" : "caret-institucional",
          )}
        />
        {tipo === "password" ? (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Ocultar lo escrito" : "Mostrar lo escrito"}
            aria-pressed={visible}
            className="text-institucional focus-visible:outline-institucional absolute right-0 bottom-1 grid size-11 place-items-center rounded-full outline-offset-2 focus-visible:outline-3"
          >
            {visible ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
          </button>
        ) : valido ? (
          <TrazoChulito className="text-sostenibilidad dibujar absolute right-2 bottom-3" />
        ) : null}
      </div>
      <div className="relative -mt-1 h-3.5">
        <TrazoSubrayado className="text-institucional/30 absolute inset-0" />
        <TrazoSubrayado
          className={cn(
            "trazo-enfoque absolute inset-0",
            invalido ? "text-tradicion trazo-vibra trazo-lleno" : COLORES[color],
          )}
        />
      </div>
      {descripcion && !invalido ? <p className="text-muted-foreground text-sm">{descripcion}</p> : null}
      {invalido ? (
        <p id={idError} className="font-titulo text-tradicion text-base tracking-wide">
          {errores[0]?.message}
        </p>
      ) : null}
    </div>
  )
}
