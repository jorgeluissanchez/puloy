"use client"

import { useEffect } from "react"

/** Al volver con el navegador la vista cambia sin animar: el morph hacia atrás hacía saltar la tarjeta. */
export function SinTransicionAlVolver() {
  useEffect(() => {
    const raiz = document.documentElement
    let temporizador: ReturnType<typeof setTimeout> | undefined
    const alVolver = () => {
      raiz.dataset.volviendo = ""
      clearTimeout(temporizador)
      temporizador = setTimeout(() => delete raiz.dataset.volviendo, 1500)
    }
    window.addEventListener("popstate", alVolver)
    return () => {
      window.removeEventListener("popstate", alVolver)
      clearTimeout(temporizador)
    }
  }, [])
  return null
}
