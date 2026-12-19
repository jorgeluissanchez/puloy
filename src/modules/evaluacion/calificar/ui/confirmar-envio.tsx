"use client"

import { claseContorno, PlacaContorno } from "@/shared/components/boton-contorno"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog"
import { BotonSello } from "@/shared/components/boton-sello"

interface Props {
  abierto: boolean
  total: number
  penalizada: boolean
  notas: ReadonlyArray<{ nombre: string; nota: number | null }>
  onConfirmar: () => void
  onCancelar: () => void
}

/** El fallo es inmodificable: se confirma antes de enviar. */
export function ConfirmarEnvio({ abierto, total, penalizada, notas, onConfirmar, onCancelar }: Props) {
  return (
    <AlertDialog open={abierto} onOpenChange={(abrir) => (abrir ? undefined : onCancelar())}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>¿Enviar la calificación?</AlertDialogTitle>
          <AlertDialogDescription>
            Puntaje total: <strong className="tabular-nums">{total.toFixed(2)}</strong>
            {penalizada ? " · con penalización" : ""}. Una vez enviada no se puede modificar.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <dl className="grid gap-1 text-sm">
          {notas.map((n) => (
            <div key={n.nombre} className="flex justify-between gap-3 border-b pb-1 last:border-0">
              <dt className="text-sm">{n.nombre}</dt>
              <dd className="text-base font-bold tabular-nums">{n.nota ?? "–"}</dd>
            </div>
          ))}
        </dl>
        <AlertDialogFooter>
          <AlertDialogCancel className={claseContorno}>
            <PlacaContorno />
            Volver a revisar
          </AlertDialogCancel>
          <BotonSello type="button" onClick={onConfirmar}>
            Enviar calificación
          </BotonSello>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
