"use client"

import { useState } from "react"
import { createPortal } from "react-dom"
import { BotonSello } from "@/shared/components/boton-sello"
import { BotonContorno } from "@/shared/components/boton-contorno"
import { cn } from "@/shared/lib/utils"
import { CampoRotulado } from "./campo-rotulado"
import { useFormContext } from "./contextos"
import { useModal } from "@/shared/components/modal-contexto"
import { TrazoSubrayado } from "@/shared/components/trazos"

import { CLASE_CONTROL, Rotulado, useEstadoCampo, type PropsCampo } from "./rotulado"

export function CampoTexto({
  etiqueta,
  descripcion,
  placeholder,
  tipo = "text",
}: PropsCampo & { tipo?: "text" | "email" | "tel" | "password" }) {
  return <CampoRotulado etiqueta={etiqueta} descripcion={descripcion} placeholder={placeholder} tipo={tipo} />
}

export function CampoNumero({ etiqueta, descripcion, placeholder }: PropsCampo) {
  const { campo, errores, invalido, id } = useEstadoCampo<number | null>()
  return (
    <Rotulado id={id} etiqueta={etiqueta} descripcion={descripcion} invalido={invalido} errores={errores}>
      <input
        id={id}
        name={campo.name}
        type="number"
        inputMode="numeric"
        placeholder={placeholder}
        value={campo.state.value ?? ""}
        onBlur={campo.handleBlur}
        onChange={(evento) => campo.handleChange(evento.target.value === "" ? null : Number(evento.target.value))}
        aria-invalid={invalido}
        aria-describedby={invalido ? `${id}-error` : undefined}
        className={cn(CLASE_CONTROL, "h-12 tabular-nums")}
      />
    </Rotulado>
  )
}

/** Color del contador: amarillo vivo desde 20 antes del tope, rojo vivo (con temblor) al llegar. */
export function estadoContador(largo: number, maximo: number): "normal" | "cerca" | "tope" {
  if (largo >= maximo) return "tope"
  if (largo >= maximo - 20) return "cerca"
  return "normal"
}

export function CampoAreaTexto({ etiqueta, descripcion, placeholder, maximo }: PropsCampo & { maximo?: number }) {
  const { campo, errores, invalido, id } = useEstadoCampo<string>()
  const [recortado, setRecortado] = useState(false)
  const largo = [...campo.state.value].length
  const estado = maximo ? estadoContador(largo, maximo) : "normal"
  return (
    <Rotulado
      id={id}
      etiqueta={etiqueta}
      descripcion={recortado ? `Lo pegado era más largo: se recortó a ${maximo} caracteres.` : descripcion}
      invalido={invalido}
      errores={errores}
      sinTrazo
      extra={
        maximo ? (
          <span
            aria-live="polite"
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-sm font-bold tabular-nums",
              estado === "normal" && "text-[#0D2436]",
              estado === "cerca" && "bg-[#FFC603] text-[#0D2436]",
              estado === "tope" && "contador-tope bg-[#E10600] text-white",
            )}
          >
            {largo}/{maximo}
          </span>
        ) : null
      }
    >
      <textarea
        id={id}
        name={campo.name}
        placeholder={placeholder}
        maxLength={maximo}
        rows={3}
        value={campo.state.value}
        onBlur={campo.handleBlur}
        onPaste={(evento) => {
          if (!maximo) return
          const pegado = evento.clipboardData.getData("text")
          setRecortado([...campo.state.value].length + [...pegado].length > maximo)
        }}
        onChange={(evento) => {
          const valor = [...evento.target.value]
          campo.handleChange(maximo ? valor.slice(0, maximo).join("") : evento.target.value)
        }}
        aria-invalid={invalido}
        aria-describedby={invalido ? `${id}-error` : undefined}
        // Un renglón dibujado bajo cada línea de texto (2 rem de interlineado).
        className={cn(
          CLASE_CONTROL,
          "min-h-24 resize-none [field-sizing:content] bg-[repeating-linear-gradient(transparent,transparent_calc(2rem-2px),rgb(13_36_54/0.25)_calc(2rem-2px),rgb(13_36_54/0.25)_2rem)] leading-8",
        )}
      />
    </Rotulado>
  )
}

export interface Opcion {
  valor: string
  etiqueta: string
}

export function CampoSeleccion({ etiqueta, descripcion, opciones }: PropsCampo & { opciones: readonly Opcion[] }) {
  const { campo, errores, invalido, id } = useEstadoCampo<string>()
  return (
    <Rotulado id={id} etiqueta={etiqueta} descripcion={descripcion} invalido={invalido} errores={errores}>
      <select
        id={id}
        name={campo.name}
        value={campo.state.value}
        onBlur={campo.handleBlur}
        onChange={(evento) => campo.handleChange(evento.target.value)}
        aria-invalid={invalido}
        aria-describedby={invalido ? `${id}-error` : undefined}
        className={cn(CLASE_CONTROL, "h-12 cursor-pointer appearance-none pr-10")}
      >
        <option value="">Selecciona…</option>
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.etiqueta}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="#0D2436"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="pointer-events-none absolute right-1 bottom-3 size-6"
      >
        <path d="M5.2 9.4c2.3 1.8 4.4 3.9 6.6 6 2.2-2.4 4.4-4.6 7-6.6" />
      </svg>
    </Rotulado>
  )
}

/** Sin cambios: contorno de tinta con «Sin cambios» (nunca un rojo lavado). Con cambios: la placa roja viva. */
export function BotonGuardar({
  texto = "Guardar",
  siempreActivo = false,
}: {
  texto?: string
  siempreActivo?: boolean
}) {
  const formulario = useFormContext()
  const modal = useModal()
  const boton = (
    <formulario.Subscribe selector={(estado) => [estado.isDirty, estado.isSubmitting] as const}>
      {([sucio, enviando]) =>
        !sucio && !siempreActivo ? (
          <BotonContorno type="submit" disabled aria-label={texto} className="w-full sm:w-auto">
            Sin cambios
          </BotonContorno>
        ) : (
          <BotonSello type="submit" cargando={enviando} textoCargando="Guardando…">
            {texto}
          </BotonSello>
        )
      }
    </formulario.Subscribe>
  )
  if (!modal) return boton
  // Pie del modal: su propia fila bajo el cuerpo con scroll. El submit oculto mantiene Enter dentro del form.
  const enviar = (
    <formulario.Subscribe selector={(estado) => [estado.isDirty, estado.isSubmitting] as const}>
      {([sucio, enviando]) =>
        !sucio && !siempreActivo ? (
          <BotonContorno type="button" disabled aria-label={texto} className="w-full">
            Sin cambios
          </BotonContorno>
        ) : (
          <BotonSello
            type="button"
            cargando={enviando}
            textoCargando="Guardando…"
            className="w-full"
            onClick={() => void formulario.handleSubmit()}
          >
            {texto}
          </BotonSello>
        )
      }
    </formulario.Subscribe>
  )
  return (
    <>
      <button type="submit" tabIndex={-1} aria-hidden className="sr-only" />
      {modal.pie
        ? createPortal(
            <div className="grid grid-cols-2 gap-3 bg-white px-(--modal-px) pb-(--modal-px)">
              <TrazoSubrayado className="col-span-2 h-2.5 text-[#0D2436]" />
              <BotonContorno onClick={modal.onCerrar} className="w-full">
                Cancelar
              </BotonContorno>
              {enviar}
            </div>,
            modal.pie,
          )
        : null}
    </>
  )
}
