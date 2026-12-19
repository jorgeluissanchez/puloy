"use client"

import { useState } from "react"
import { Confirmar } from "@/shared/components/confirmar"
import { cn } from "@/shared/lib/utils"
import { Switch } from "@/shared/ui/switch"
import { textoInterruptor, type Interruptor } from "../model/evento"

interface Props {
  calificacionHabilitada: boolean
  rankingPublicado: boolean
  onCambiar: (interruptor: Interruptor, valor: boolean) => Promise<unknown>
}

const textos: Record<Interruptor, { etiqueta: string; si: string; no: string; activo: string; inactivo: string }> = {
  calificacion: {
    etiqueta: "Calificación habilitada",
    si: "Abierta",
    no: "Cerrada",
    activo: "Los jurados asignados pueden enviar calificaciones desde su celular.",
    inactivo: "Nadie puede enviar calificaciones. Lo ya enviado se conserva.",
  },
  ranking: {
    etiqueta: "Ranking publicado",
    si: "Visible",
    no: "Oculto",
    activo: "Los jurados ven el ranking por categoría (solo promedios).",
    inactivo: "Solo la administración ve el ranking.",
  },
}

/** Panel «Estado del evento»: dos interruptores con su efecto explicado; cada cambio pide confirmación. */
export function InterruptoresEvento({ calificacionHabilitada, rankingPublicado, onCambiar }: Props) {
  const [pendiente, setPendiente] = useState<{ interruptor: Interruptor; valor: boolean } | null>(null)
  const texto = pendiente ? textoInterruptor(pendiente.interruptor, pendiente.valor) : null

  const fila = (interruptor: Interruptor, valor: boolean) => {
    const t = textos[interruptor]
    return (
      <div
        className={cn(
          "flex items-start gap-4 rounded-xl border-2 p-5 transition-colors",
          valor ? "border-sostenibilidad bg-sostenibilidad/10" : "bg-card border-dashed",
        )}
      >
        <Switch
          id={`interruptor-${interruptor}`}
          checked={valor}
          onCheckedChange={(nuevo) => setPendiente({ interruptor, valor: nuevo })}
          className="mt-1"
        />
        <div className="grid gap-0.5">
          <span className="flex flex-wrap items-center gap-2">
            <label htmlFor={`interruptor-${interruptor}`} className="cursor-pointer font-semibold">
              {t.etiqueta}
            </label>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-semibold",
                valor ? "bg-sostenibilidad/20 text-institucional" : "bg-muted text-muted-foreground",
              )}
            >
              {valor ? t.si : t.no}
            </span>
          </span>
          <span className="text-sm">{valor ? t.activo : t.inactivo}</span>
        </div>
      </div>
    )
  }

  return (
    <section aria-labelledby="estado-evento" className="grid gap-3">
      <h2 id="estado-evento" className="text-lg">
        Las llaves de la noche
      </h2>
      <div className="grid gap-3 md:grid-cols-2">
        {fila("calificacion", calificacionHabilitada)}
        {fila("ranking", rankingPublicado)}
      </div>
      <Confirmar
        abierto={pendiente !== null}
        titulo={texto?.titulo ?? ""}
        descripcion={texto?.descripcion ?? ""}
        confirmar={texto?.confirmar ?? "Confirmar"}
        onCancelar={() => setPendiente(null)}
        onConfirmar={async () => {
          if (pendiente) await onCambiar(pendiente.interruptor, pendiente.valor)
          setPendiente(null)
        }}
      />
    </section>
  )
}
