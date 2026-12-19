"use client"

import { createContext, useContext } from "react"

/** Lo que un formulario necesita saber de su modal: cómo cerrarlo desde el pie fijo. */
export const ModalContexto = createContext<{ onCerrar: () => void } | null>(null)
export const useModal = () => useContext(ModalContexto)
