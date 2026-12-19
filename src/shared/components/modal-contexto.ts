"use client"

import { createContext, useContext } from "react"

/** Lo que un formulario necesita saber de su modal: cómo cerrarlo y dónde pintar su pie (fila propia, fuera del scroll). */
export const ModalContexto = createContext<{ onCerrar: () => void; pie: HTMLElement | null } | null>(null)
export const useModal = () => useContext(ModalContexto)
