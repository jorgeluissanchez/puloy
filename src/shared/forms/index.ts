"use client"

import { createFormHook } from "@tanstack/react-form"
import { BotonGuardar, CampoAreaTexto, CampoInterruptor, CampoNumero, CampoSeleccion, CampoTexto } from "./campos"
import { CampoRotulado } from "./campo-rotulado"
import { fieldContext, formContext } from "./contextos"

/**
 * El ÚNICO patrón de formulario: `useFormulario` + `form.AppField`.
 * Campo reutilizable nuevo → se registra aquí. Campo de dominio → en el módulo con `useFieldContext`.
 */
export const { useAppForm: useFormulario, withForm: conFormulario } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { CampoRotulado, CampoTexto, CampoNumero, CampoAreaTexto, CampoSeleccion, CampoInterruptor },
  formComponents: { BotonGuardar },
})

export { useFieldContext, useFormContext } from "./contextos"
export { aMensajes } from "./errores"
export type { Opcion } from "./campos"
