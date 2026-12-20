"use client"

import type { ReactNode } from "react"
import { createPortal } from "react-dom"
import { useModal } from "./modal-contexto"
import { TrazoSubrayado } from "./trazos"

/** Clases de cada botón del pie: mismo ancho (grid de 2) y alto (56 px). */
export const CLASE_BOTON_PIE = "w-full min-h-14 min-w-0 sm:w-full"

/**
 * Pie del modal: fila fija bajo el cuerpo con scroll, dos botones iguales (secundario y principal).
 * Fuera de un modal pinta la misma fila en su sitio.
 */
export function PieModal({ secundario, principal }: { secundario: ReactNode; principal: ReactNode }) {
  const modal = useModal()
  const fila = (
    <div className="grid grid-cols-2 gap-3 bg-white px-(--modal-px) pb-(--modal-px)">
      <TrazoSubrayado className="col-span-2 h-2.5 text-[#0D2436]" />
      {secundario}
      {principal}
    </div>
  )
  if (!modal) return fila
  return modal.pie ? createPortal(fila, modal.pie) : null
}
