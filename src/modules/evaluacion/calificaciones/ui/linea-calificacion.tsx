import { Ban } from "lucide-react"
import { SelloIniciales } from "@/shared/components/sello-iniciales"
import { formatearMomento } from "@/shared/lib/fechas"
import { cn } from "@/shared/lib/utils"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu"
import { BotonMenuPuntos } from "@/shared/components/boton-menu-puntos"
import type { CalificacionAdmin } from "../model/calificacion-admin"
import { CuentasNotas } from "./cuentas-notas"

export const formatoTotal = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Una calificación de un jurado: sello, hora, cuentas de notas, total y su estado. */
export function LineaCalificacion({
  calificacion: c,
  onAnular,
}: {
  calificacion: CalificacionAdmin
  onAnular: (c: CalificacionAdmin) => void
}) {
  const anulada = c.anulacion !== null
  return (
    <li className="relative grid border-b-2 border-dotted border-[#102335]/25 last:border-b-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3 lg:grid-cols-[auto_minmax(10rem,14rem)_minmax(0,1fr)_auto_auto]">
      <SelloIniciales nombre={c.jurado.nombre} className={cn("size-11", anulada && "opacity-60 grayscale")} />
      <div className="grid min-w-0">
        <span className="truncate font-semibold">{c.jurado.nombre}</span>
        <span className="text-muted-foreground text-xs">{formatearMomento(c.enviadaEl)}</span>
      </div>
      <div className="col-span-full row-start-2 grid gap-1 lg:col-span-1 lg:row-start-1 lg:col-start-3">
        <div className={cn("flex flex-wrap items-center gap-3", anulada && "opacity-70")}>
          <CuentasNotas notas={c.notas} nombre={c.jurado.nombre} tachadas={anulada} />
          {anulada ? <SelloAnulada /> : null}
        </div>
        {anulada ? <span className="text-sm">Motivo: {c.anulacion?.motivo}</span> : null}
        {c.penalizada ? <span className="text-sm">Penalización: {c.motivoPenalizacion}</span> : null}
      </div>
      <div className="row-start-1 grid justify-items-end text-right lg:col-start-4">
        <span className={cn("text-lg font-bold tabular-nums", anulada && "text-muted-foreground line-through")}>
          {formatoTotal.format(c.total)}
        </span>
        {anulada ? null : (
          <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
            <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
              <path
                d="M2.5 8.6c1.3 1 2.4 2.2 3.3 3.6C7.7 8.4 10.3 5.2 13.6 2.8"
                fill="none"
                stroke="#2B7F27"
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            </svg>
            Vigente
          </span>
        )}
      </div>
      <div className="col-start-3 row-start-2 self-start lg:col-start-5 lg:row-start-1 lg:self-center">
        {anulada ? (
          <span className="block size-12" aria-hidden />
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <BotonMenuPuntos
                  className="size-12"
                  aria-label={`Acciones de la calificación de ${c.jurado.nombre} a ${c.grupo.nombre}`}
                />
              }
            />
            <DropdownMenuContent align="end" className="min-w-52">
              <DropdownMenuItem variant="destructive" className="min-h-12" onClick={() => onAnular(c)}>
                <Ban aria-hidden />
                Anular calificación
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </li>
  )
}

/** Sello rojo ladeado con tinta irregular. */
function SelloAnulada() {
  return (
    <span className="relative isolate inline-grid -rotate-8 px-3 py-1 text-sm font-black tracking-[0.2em] text-[#D10000] uppercase">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden className="absolute inset-0 -z-10 size-full">
        <path
          d="M3 5 Q50 1 97 4 Q99 20 96 36 Q50 39 4 36 Q1 20 3 5 Z"
          fill="#FFFFFF"
          fillOpacity={0.85}
          stroke="#D10000"
          strokeWidth={2.6}
          strokeDasharray="22 3 9 2 30 4"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M7 9 Q50 6 93 8 Q95 20 92 32 Q50 35 8 32 Q6 20 7 9 Z"
          fill="none"
          stroke="#D10000"
          strokeOpacity={0.6}
          strokeWidth={1.2}
          strokeDasharray="14 4 6 3"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      Anulada
    </span>
  )
}
