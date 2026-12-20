"use client"

import { Dialog } from "@base-ui/react/dialog"
import { useState, type ReactNode } from "react"
import { ModalContexto } from "./modal-contexto"
import { vigilarFundido } from "./fundido-scroll"

interface Props {
  abierto: boolean
  onCerrar: () => void
  titulo: string
  descripcion?: string
  children: ReactNode
}

const MARCO =
  "fixed z-50 flex flex-col [--modal-px:20px] sm:[--modal-px:24px] overflow-hidden bg-white text-[#0D2436] shadow-[5px_6px_0_#0D2436] ring-[2.5px] ring-[#0D2436] outline-none dialogo-sello " +
  "inset-x-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] max-h-[calc(100dvh-1.5rem-env(safe-area-inset-bottom))] rounded-[1.9rem_1.4rem_1.6rem_1.5rem] " +
  "sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:w-[min(36rem,calc(100vw-2rem))] sm:max-h-[min(calc(100dvh-4rem),52rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[1.9rem_1.3rem_2.1rem_1.5rem/1.4rem_1.9rem_1.3rem_2rem] sm:pb-0"

/**
 * Modal con marco de tinta en tres zonas: cabecera fija, cuerpo que es lo único que hace scroll y pie fijo
 * (el BotonGuardar del formulario se pega abajo). En celular es una hoja inferior.
 */
export function DialogoFormulario({ abierto, onCerrar, titulo, descripcion, children }: Props) {
  const [pie, setPie] = useState<HTMLDivElement | null>(null)
  return (
    <Dialog.Root open={abierto} onOpenChange={(abrir) => (abrir ? undefined : onCerrar())}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#0D2436]/45" />
        <Dialog.Popup className={MARCO}>
          <header className="flex shrink-0 items-start justify-between gap-3 px-(--modal-px) pt-5 pb-3">
            <div className="grid gap-1">
              <Dialog.Title className="font-titulo text-[clamp(30px,3vw,34px)] leading-tight">{titulo}</Dialog.Title>
              {descripcion ? <Dialog.Description className="text-base">{descripcion}</Dialog.Description> : null}
            </div>
            <Dialog.Close
              aria-label="Cerrar"
              className="-mt-1 -mr-2 grid size-12 shrink-0 place-items-center rounded-full hover:bg-[#FFC603]/40"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="size-6">
                <path
                  d="M5.5 5.8c4.4 3.9 8.6 8 12.6 12.6M18.2 5.4c-4.2 4.5-8.3 8.8-12.6 13"
                  fill="none"
                  stroke="#0D2436"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                />
              </svg>
            </Dialog.Close>
          </header>
          <div
            ref={vigilarFundido}
            className="cuerpo-modal min-h-0 flex-1 overflow-y-auto overscroll-contain px-(--modal-px) pb-4"
          >
            <ModalContexto value={{ onCerrar, pie }}>{children}</ModalContexto>
          </div>
          <div ref={setPie} className="shrink-0 empty:hidden" />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
