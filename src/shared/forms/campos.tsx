"use client"

import { useId, type ReactNode } from "react"
import { BotonSello } from "@/shared/components/boton-sello"
import { CampoRotulado } from "./campo-rotulado"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field"
import { Input } from "@/shared/ui/input"
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select"
import { Switch } from "@/shared/ui/switch"
import { Textarea } from "@/shared/ui/textarea"
import { useFieldContext, useFormContext } from "./contextos"
import { aMensajes } from "./errores"

interface PropsCampo {
  etiqueta: string
  descripcion?: ReactNode
  placeholder?: string
}

function useEstadoCampo<T>() {
  const campo = useFieldContext<T>()
  const errores = aMensajes(campo.state.meta.errors)
  const invalido = (campo.state.meta.isTouched || campo.form.state.submissionAttempts > 0) && errores.length > 0
  const id = `${useId()}-${campo.name}`
  return { campo, errores, invalido, id }
}

function Envoltura(props: {
  id: string
  etiqueta: string
  descripcion?: ReactNode | undefined
  invalido: boolean
  errores: Array<{ message: string }>
  children: ReactNode
}) {
  return (
    <Field data-invalid={props.invalido}>
      <FieldLabel htmlFor={props.id}>{props.etiqueta}</FieldLabel>
      {props.children}
      {props.descripcion ? <FieldDescription>{props.descripcion}</FieldDescription> : null}
      {props.invalido ? <FieldError errors={props.errores} /> : null}
    </Field>
  )
}

export function CampoTexto({
  etiqueta,
  descripcion,
  placeholder,
  tipo = "text",
}: PropsCampo & { tipo?: "text" | "email" | "tel" | "password" | "date" }) {
  const { campo, errores, invalido, id } = useEstadoCampo<string>()
  if (tipo !== "date")
    return <CampoRotulado etiqueta={etiqueta} descripcion={descripcion} placeholder={placeholder} tipo={tipo} />
  return (
    <Envoltura id={id} etiqueta={etiqueta} descripcion={descripcion} invalido={invalido} errores={errores}>
      <Input
        id={id}
        name={campo.name}
        type={tipo}
        placeholder={placeholder}
        value={campo.state.value}
        onBlur={campo.handleBlur}
        onChange={(evento) => campo.handleChange(evento.target.value)}
        aria-invalid={invalido}
      />
    </Envoltura>
  )
}

export function CampoNumero({ etiqueta, descripcion, placeholder }: PropsCampo) {
  const { campo, errores, invalido, id } = useEstadoCampo<number | null>()
  return (
    <Envoltura id={id} etiqueta={etiqueta} descripcion={descripcion} invalido={invalido} errores={errores}>
      <Input
        id={id}
        name={campo.name}
        type="number"
        inputMode="numeric"
        placeholder={placeholder}
        value={campo.state.value ?? ""}
        onBlur={campo.handleBlur}
        onChange={(evento) => campo.handleChange(evento.target.value === "" ? null : Number(evento.target.value))}
        aria-invalid={invalido}
      />
    </Envoltura>
  )
}

export function CampoAreaTexto({ etiqueta, descripcion, placeholder }: PropsCampo) {
  const { campo, errores, invalido, id } = useEstadoCampo<string>()
  return (
    <Envoltura id={id} etiqueta={etiqueta} descripcion={descripcion} invalido={invalido} errores={errores}>
      <Textarea
        id={id}
        name={campo.name}
        placeholder={placeholder}
        value={campo.state.value}
        onBlur={campo.handleBlur}
        onChange={(evento) => campo.handleChange(evento.target.value)}
        aria-invalid={invalido}
      />
    </Envoltura>
  )
}

export interface Opcion {
  valor: string
  etiqueta: string
}

export function CampoSeleccion({ etiqueta, descripcion, opciones }: PropsCampo & { opciones: readonly Opcion[] }) {
  const { campo, errores, invalido, id } = useEstadoCampo<string>()
  return (
    <Envoltura id={id} etiqueta={etiqueta} descripcion={descripcion} invalido={invalido} errores={errores}>
      <NativeSelect
        id={id}
        name={campo.name}
        value={campo.state.value}
        onBlur={campo.handleBlur}
        onChange={(evento) => campo.handleChange(evento.target.value)}
        aria-invalid={invalido}
      >
        <NativeSelectOption value="">Selecciona…</NativeSelectOption>
        {opciones.map((opcion) => (
          <NativeSelectOption key={opcion.valor} value={opcion.valor}>
            {opcion.etiqueta}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Envoltura>
  )
}

export function CampoInterruptor({ etiqueta, descripcion }: PropsCampo) {
  const campo = useFieldContext<boolean>()
  const id = `${useId()}-${campo.name}`
  return (
    <Field orientation="horizontal">
      <Switch id={id} checked={campo.state.value} onCheckedChange={(valor) => campo.handleChange(valor)} />
      <div className="grid gap-1">
        <FieldLabel htmlFor={id}>{etiqueta}</FieldLabel>
        {descripcion ? <FieldDescription>{descripcion}</FieldDescription> : null}
      </div>
    </Field>
  )
}

/** Deshabilitado mientras no haya cambios o se esté enviando. */
export function BotonGuardar({
  texto = "Guardar",
  siempreActivo = false,
}: {
  texto?: string
  siempreActivo?: boolean
}) {
  const formulario = useFormContext()
  return (
    <formulario.Subscribe selector={(estado) => [estado.isDirty, estado.isSubmitting] as const}>
      {([sucio, enviando]) => (
        <BotonSello type="submit" disabled={!sucio && !siempreActivo} cargando={enviando} textoCargando="Guardando…">
          {texto}
        </BotonSello>
      )}
    </formulario.Subscribe>
  )
}
