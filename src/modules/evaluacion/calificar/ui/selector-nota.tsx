"use client"

import { aMensajes, useFieldContext } from "@/shared/forms"
import { cn } from "@/shared/lib/utils"
import { FieldError } from "@/shared/ui/field"
import { NOTA_MAXIMA, NOTA_MINIMA, type Criterio } from "../model/puntaje"

const valores = Array.from({ length: NOTA_MAXIMA - NOTA_MINIMA + 1 }, (_, i) => i + NOTA_MINIMA)

/** Diez botones 0–9 pensados para el pulgar. Radios nativos: accesibles y fáciles de probar. */
export function SelectorNota({ criterio, numero }: { criterio: Criterio; numero: number }) {
  const campo = useFieldContext<number | null>()
  const errores = aMensajes(campo.state.meta.errors)
  const invalido = campo.form.state.submissionAttempts > 0 && errores.length > 0
  const elegida = campo.state.value

  return (
    <fieldset
      className={cn("bg-card grid gap-3 rounded-xl border p-4", invalido && "border-destructive")}
      aria-invalid={invalido}
    >
      <legend className="sr-only">{criterio.nombre}</legend>
      <div className="flex items-start justify-between gap-3" aria-hidden>
        <div className="grid gap-0.5">
          <span className="text-muted-foreground font-mono text-xs font-bold">
            {String(numero).padStart(2, "0")} · {criterio.peso} %
          </span>
          <span className="leading-tight font-semibold">{criterio.nombre}</span>
        </div>
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-full border-2 text-xl font-bold tabular-nums",
            elegida === null ? "text-muted-foreground border-dashed" : "border-institucional",
          )}
        >
          {elegida ?? "–"}
        </span>
      </div>
      {criterio.descripcion ? <p className="text-muted-foreground -mt-1 text-sm">{criterio.descripcion}</p> : null}
      <div role="radiogroup" aria-label={criterio.nombre} className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {valores.map((valor) => {
          const marcado = elegida === valor
          return (
            <label
              key={valor}
              className={cn(
                "flex h-12 cursor-pointer items-center justify-center rounded-lg border text-lg font-semibold tabular-nums transition-[background-color,transform] duration-150 active:scale-95",
                "has-[:focus-visible]:ring-ring/60 has-[:focus-visible]:ring-3",
                marcado
                  ? "border-institucional bg-institucional text-white"
                  : "bg-background hover:border-institucional/40",
              )}
            >
              <input
                type="radio"
                className="sr-only"
                name={campo.name}
                value={valor}
                checked={marcado}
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
