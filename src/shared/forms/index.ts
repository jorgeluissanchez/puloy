"use client"

import { createFormHook } from "@tanstack/react-form"
import { BotonGuardar, CampoAreaTexto, CampoNumero, CampoSeleccion, CampoTexto } from "./campos"
import { SelectorFecha } from "./selector-fecha"
import { CampoInterruptor } from "./campo-interruptor"
import { CampoRotulado } from "./campo-rotulado"
import { fieldContext, formContext } from "./contextos"

/**
 * El ÚNICO patrón de formulario: `useFormulario` + `form.AppField`.
 * Campo reutilizable nuevo → se registra aquí. Campo de dominio → en el módulo con `useFieldContext`.
 */
export const { useAppForm: useFormulario, withForm: conFormulario } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    CampoRotulado,
    CampoTexto,
    CampoNumero,
    CampoAreaTexto,
    CampoSeleccion,
    CampoInterruptor,
    SelectorFecha,
  },
  formComponents: { BotonGuardar },
})

export { useFieldContext, useFormContext } from "./contextos"
export { aMensajes } from "./errores"
export type { Opcion } from "./campos"
