"use client"

import { useState } from "react"
import { Confirmar } from "@/shared/components/confirmar"
import { MarcoTinta } from "@/shared/components/marco-tinta"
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
      <MarcoTinta
        semilla={`interruptor-${interruptor}`}
        color={valor ? "#01A934" : "#0D2436"}
        amplitud={0.3}
        altoEstimado={140}
        className="flex items-start gap-4"
      >
        <svg viewBox="0 0 32 32" aria-hidden className="size-10 shrink-0 -rotate-12">
          <g
            fill={valor ? "#FFC603" : "#FFFFFF"}
            stroke="#0D2436"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11.5 4.5c3.8-.4 6.6 2.6 6.2 6.1-.4 3.3-3.4 5.6-6.6 5.1-3.2-.5-5.2-3.5-4.6-6.6.5-2.4 2.5-4.3 5-4.6Z" />
            <path fill="none" d="M16.2 14.4 27 25.6M22.4 20.8l-2.6 2.7M25.2 23.6l-2.4 2.6" />
          </g>
        </svg>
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
                valor ? "bg-[#01A934] text-[#0D2436]" : "border-2 border-[#0D2436] bg-white text-[#0D2436]",
              )}
            >
              {valor ? t.si : t.no}
            </span>
          </span>
          <span className="text-sm">{valor ? t.activo : t.inactivo}</span>
        </div>
      </MarcoTinta>
    )
  }

  return (
    <section aria-labelledby="estado-evento" className="grid gap-3">
      <h2 id="estado-evento" className="font-titulo">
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
