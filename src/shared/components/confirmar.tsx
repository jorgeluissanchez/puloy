"use client"

import { useRef, type ReactNode } from "react"
import { BotonContorno, claseContorno, PlacaContorno } from "@/shared/components/boton-contorno"
import { BotonSello } from "@/shared/components/boton-sello"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog"

interface Props {
  abierto: boolean
  titulo: string
  descripcion: ReactNode
  confirmar: string
  destructivo?: boolean
  /** Texto del botón que cierra sin hacer nada. */
  cancelar?: string
  /** Quedarse es lo principal: «cancelar» va en sello y «confirmar» en contorno rojo. */
  quedarse?: boolean
  icono?: ReactNode
  onConfirmar: () => void
  onCancelar: () => void
}

function IconoAdvertencia() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="size-8">
      <path
        d="M24 5.5c1.6 0 2.6 1 3.5 2.6l15 27.5c1.4 2.6.2 5.2-3 5.4-10 .6-21 .6-31 0-3.2-.2-4.4-2.8-3-5.4l15-27.5C21.4 6.5 22.4 5.5 24 5.5z"
        fill="#FE0405"
        stroke="#0D2436"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M24 16.5l.6 12" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <circle cx="24.4" cy="34.5" r="2.4" fill="#FFFFFF" />
    </svg>
  )
}

function IconoSelloAccion() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="size-8 -rotate-6">
      <path
        d="M17 6h14l-2 14h7c3 0 5 2 5 5v4H7v-4c0-3 2-5 5-5h7z"
        fill="#FFC603"
        stroke="#0D2436"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M6 33h36c.5 3-.5 5-3 5H9c-2.5 0-3.5-2-3-5z"
        fill="#FE0405"
        stroke="#0D2436"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M10 43.5c8-1.5 20-1.5 28 0" stroke="#01B1EE" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** Diálogo de confirmación con marco de tinta; en las destructivas el foco inicial queda en Cancelar. */
export function DialogoConfirmar({
  abierto,
  titulo,
  descripcion,
  confirmar,
  destructivo = false,
  cancelar: textoCancelar = "Cancelar",
  quedarse = false,
  icono,
  onConfirmar,
  onCancelar,
}: Props) {
  const cancelar = useRef<HTMLButtonElement>(null)
  const principal = useRef<HTMLButtonElement>(null)
  return (
    <AlertDialog open={abierto} onOpenChange={(abrir) => (abrir ? undefined : onCancelar())}>
      <AlertDialogContent initialFocus={quedarse ? principal : destructivo ? cancelar : undefined}>
        <AlertDialogHeader>
          <AlertDialogMedia>{icono ?? (destructivo ? <IconoAdvertencia /> : <IconoSelloAccion />)}</AlertDialogMedia>
          <AlertDialogTitle>{titulo}</AlertDialogTitle>
          <AlertDialogDescription>{descripcion}</AlertDialogDescription>
        </AlertDialogHeader>
        {quedarse ? (
          <AlertDialogFooter>
            <BotonContorno peligro onClick={onConfirmar}>
              {confirmar}
            </BotonContorno>
            <BotonSello ref={principal} type="button" onClick={onCancelar}>
              {textoCancelar}
            </BotonSello>
          </AlertDialogFooter>
        ) : (
          <AlertDialogFooter>
            <AlertDialogCancel ref={cancelar} className={claseContorno}>
              <PlacaContorno />
              {textoCancelar}
            </AlertDialogCancel>
            <BotonSello type="button" onClick={onConfirmar}>
              {confirmar}
            </BotonSello>
          </AlertDialogFooter>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}

export const Confirmar = DialogoConfirmar
