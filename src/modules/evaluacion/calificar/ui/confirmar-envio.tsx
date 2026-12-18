"use client"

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
  total: number
  penalizada: boolean
  onConfirmar: () => void
  onCancelar: () => void
}

/** El fallo es inmodificable: se confirma antes de enviar. */
export function ConfirmarEnvio({ abierto, total, penalizada, onConfirmar, onCancelar }: Props) {
  return (
    <AlertDialog open={abierto} onOpenChange={(abrir) => (abrir ? undefined : onCancelar())}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Enviar la calificación?</AlertDialogTitle>
          <AlertDialogDescription>
            Puntaje total: <strong className="tabular-nums">{total.toFixed(2)}</strong>
            {penalizada ? " · con penalización" : ""}. Una vez enviada no se puede modificar.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Volver a revisar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirmar}>Enviar calificación</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
