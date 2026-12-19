"use client"

import { Check, Copy, Ellipsis } from "lucide-react"
import { useState } from "react"
import { AvatarRombo } from "@/shared/components/afiche"
import { BarraAvance } from "@/shared/components/barra-avance"
import { formatearMomento } from "@/shared/lib/fechas"
import { cn } from "@/shared/lib/utils"
import { Button } from "@/shared/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu"
import type { EstadoJurado, FichaJurado } from "../model/ficha-jurado"

const estados: Record<EstadoJurado, { texto: string; clase: string }> = {
  "sin-asignar": { texto: "Sin asignar", clase: "bg-muted text-muted-foreground" },
  asignado: { texto: "Asignado, sin calificar", clase: "bg-alegria/30 text-institucional" },
  calificando: { texto: "Calificando", clase: "bg-rio/20 text-institucional" },
  termino: { texto: "Terminó", clase: "bg-sostenibilidad/20 text-institucional" },
}

interface Props {
  ficha: FichaJurado
  eventosLibres: ReadonlyArray<{ id: string; nombre: string }>
  onVerDetalle: () => void
  onAsignar: (eventoId: string) => void
  onNuevaContrasena: () => void
}

/** El jurado como persona: retrato, usuario para copiar, dónde está y cómo va. */
export function TarjetaJurado({ ficha, eventosLibres, onVerDetalle, onAsignar, onNuevaContrasena }: Props) {
  const [copiado, setCopiado] = useState(false)
  const estado = estados[ficha.estado]
  return (
    <article className="bg-card grid gap-3 rounded-2xl border p-4" aria-label={ficha.nombre}>
      <div className="flex items-start gap-3">
        <AvatarRombo nombre={ficha.nombre} className="size-12" />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h3 className="truncate text-base">{ficha.nombre}</h3>
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground inline-flex min-h-8 w-fit items-center gap-1 font-mono text-sm"
            aria-label={`Copiar usuario ${ficha.usuario}`}
            onClick={async () => {
              await navigator.clipboard.writeText(ficha.usuario)
              setCopiado(true)
            }}
          >
            {ficha.usuario}
            {copiado ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          </button>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon" aria-label={`Acciones de ${ficha.nombre}`} />}
          >
            <Ellipsis aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-56">
            <DropdownMenuItem onClick={onVerDetalle}>Ver detalle</DropdownMenuItem>
            {eventosLibres.map((e) => (
              <DropdownMenuItem key={e.id} onClick={() => onAsignar(e.id)}>
                Asignar a {e.nombre}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onNuevaContrasena}>Generar nueva contraseña</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <span className={cn("w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold", estado.clase)}>{estado.texto}</span>
      {ficha.eventos.length > 0 ? (
        <div className="grid gap-1.5">
          <p className="flex justify-between gap-2 text-sm">
            <span className="truncate">{ficha.eventos.map((e) => e.nombre).join(", ")}</span>
            <span className="shrink-0 font-semibold tabular-nums">
              {ficha.enviadas} de {ficha.total}
            </span>
          </p>
          <BarraAvance valor={ficha.enviadas} maximo={ficha.total} etiqueta={`Avance de ${ficha.nombre}`} />
          <p className="text-muted-foreground text-xs">
            {ficha.ultima
              ? `Última calificación: ${formatearMomento(ficha.ultima)}`
              : "Aún no ha enviado calificaciones."}
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">Todavía no tiene noche asignada.</p>
      )}
    </article>
  )
}
