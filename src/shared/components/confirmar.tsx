"use client"

import type { ReactNode } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog"

interface Props {
  abierto: boolean
  titulo: string
  descripcion: ReactNode
  confirmar: string
  destructivo?: boolean
  onConfirmar: () => void
  onCancelar: () => void
}

/** Confirmación de una acción irreversible o importante. El rojo de marca nunca se usa para destruir. */
export function Confirmar({
  abierto,
  titulo,
  descripcion,
  confirmar,
  destructivo = false,
  onConfirmar,
  onCancelar,
}: Props) {
  return (
    <AlertDialog open={abierto} onOpenChange={(abrir) => (abrir ? undefined : onCancelar())}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{titulo}</AlertDialogTitle>
          <AlertDialogDescription>{descripcion}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirmar}
            className={destructivo ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : undefined}
          >
            {confirmar}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
