"use client"

import { aMensajes, useFieldContext } from "@/shared/forms"
import { cn } from "@/shared/lib/utils"
import { FieldError } from "@/shared/ui/field"
import { NOTA_MAXIMA, NOTA_MINIMA, type Criterio } from "../model/puntaje"

const valores = Array.from({ length: NOTA_MAXIMA - NOTA_MINIMA + 1 }, (_, i) => i + NOTA_MINIMA)

/** Diez cápsulas 0–9 pensadas para el pulgar. Radios nativos: accesibles y fáciles de probar. */
export function SelectorNota({ criterio }: { criterio: Criterio }) {
  const campo = useFieldContext<number | null>()
  const errores = aMensajes(campo.state.meta.errors)
  const invalido = campo.form.state.submissionAttempts > 0 && errores.length > 0

  return (
    <fieldset className="grid gap-2" aria-invalid={invalido}>
      <legend className="mb-1 flex w-full items-baseline justify-between gap-2 font-semibold">
        <span>{criterio.nombre}</span>
        <span className="text-muted-foreground text-sm font-normal tabular-nums">{criterio.peso} %</span>
      </legend>
      <p className="text-muted-foreground text-sm">{criterio.descripcion}</p>
      <div role="radiogroup" aria-label={criterio.nombre} className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {valores.map((valor) => {
          const elegido = campo.state.value === valor
          return (
            <label
              key={valor}
              className={cn(
                "flex h-12 cursor-pointer items-center justify-center rounded-full border text-lg font-semibold tabular-nums transition-colors",
                "has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                elegido ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent",
              )}
            >
              <input
                type="radio"
                className="sr-only"
                name={campo.name}
                value={valor}
                checked={elegido}
                onChange={() => campo.handleChange(valor)}
              />
              {valor}
            </label>
          )
        })}
      </div>
      {invalido ? <FieldError errors={errores} /> : null}
    </fieldset>
  )
}
