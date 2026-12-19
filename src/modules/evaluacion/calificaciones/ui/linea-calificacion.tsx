import { SelloIniciales } from "@/shared/components/sello-iniciales"
import { formatearMomento } from "@/shared/lib/fechas"
import { cn } from "@/shared/lib/utils"
import { ItemTinta, MenuTinta } from "@/shared/components/menu-tinta"
import { BotonMenuPuntos } from "@/shared/components/boton-menu-puntos"
import type { CalificacionAdmin } from "../model/calificacion-admin"
import { CuentasNotas } from "./cuentas-notas"

export const formatoTotal = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Una calificación de un jurado: sello, hora, notas, total y acciones. */
export function LineaCalificacion({
  calificacion: c,
  onAnular,
}: {
  calificacion: CalificacionAdmin
  onAnular: (c: CalificacionAdmin) => void
}) {
  const anulada = c.anulacion !== null
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-2 py-3 lg:grid-cols-[auto_minmax(10rem,14rem)_minmax(0,1fr)_auto_auto]">
      <SelloIniciales nombre={c.jurado.nombre} className={cn("size-11", anulada && "opacity-60 grayscale")} />
      <div className="grid min-w-0">
        <span className="truncate font-semibold">{c.jurado.nombre}</span>
        <span className="text-muted-foreground text-xs">{formatearMomento(c.enviadaEl)}</span>
      </div>
      <div className="col-span-full row-start-2 grid gap-1 lg:col-span-1 lg:col-start-3 lg:row-start-1">
        <div className="flex flex-wrap items-center gap-3">
          <CuentasNotas notas={c.notas} nombre={c.jurado.nombre} tachadas={anulada} />
          {anulada ? <SelloAnulada /> : null}
        </div>
        {anulada ? <span className="text-sm">Motivo: {c.anulacion?.motivo}</span> : null}
        {c.penalizada ? <span className="text-sm">Penalización: {c.motivoPenalizacion}</span> : null}
      </div>
      <span
        className={cn(
          "font-titulo row-start-1 text-right text-2xl tabular-nums lg:col-start-4",
          anulada ? "text-muted-foreground line-through" : "text-institucional",
        )}
      >
        {formatoTotal.format(c.total)}
      </span>
      <div className="row-start-1 lg:col-start-5">
        {anulada ? (
          <span className="block size-12" aria-hidden />
        ) : (
          <MenuTinta
            disparador={
              <BotonMenuPuntos
                className="size-12"
                aria-label={`Acciones de la calificación de ${c.jurado.nombre} a ${c.grupo.nombre}`}
              />
            }
          >
            <ItemTinta icono="anular" destructivo onClick={() => onAnular(c)}>
              Anular calificación
            </ItemTinta>
          </MenuTinta>
        )}
      </div>
    </div>
  )
}

/** Sello rojo ladeado, limpio: doble borde de tinta. */
function SelloAnulada() {
  return (
    <span className="inline-grid -rotate-6 rounded-md border-[2.5px] border-[#D10000] bg-white px-2.5 py-0.5 text-sm font-black tracking-[0.18em] text-[#D10000] uppercase shadow-[inset_0_0_0_2px_#fff,inset_0_0_0_3px_#D10000]">
      Anulada
    </span>
  )
}
