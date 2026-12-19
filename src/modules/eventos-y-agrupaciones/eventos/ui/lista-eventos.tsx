"use client"

import { EnlaceContorno } from "@/shared/components/boton-contorno"
import { useState } from "react"
import type { IdCapa } from "@/shared/components/capa-afiche"
import { TarjetaAfiche } from "@/shared/components/tarjeta-afiche"
import { formatearRangoCorto } from "@/shared/lib/fechas"
import { rutasAdmin } from "../../rutas"
import { eventoProximo, type Evento } from "../model/evento"

const RECORTES: IdCapa[] = ["torito", "perro", "mariposa-03", "garabatos"]

/**
 * Móvil: una columna, como siempre. Escritorio: mampostería (2 columnas a 1366, 3 a 1920, 4 a 2560),
 * con el evento abierto o el próximo más alto y un recorte distinto del afiche en cada tarjeta.
 */
const BORDE_CREAR = "M4 6C30 3 70 4.5 96 3.5c1.5 30 1 60-1 92-30 1.5-62 1-91-1C2.5 66 3 36 4 6Z"

export function ListaEventos({ eventos, onCrear }: { eventos: readonly Evento[]; onCrear: () => void }) {
  const [hoy] = useState(() => new Date().toISOString().slice(0, 10))
  const proximo = eventoProximo(eventos, hoy)
  return (
    <ul className="grid gap-4 md:block md:columns-2 md:gap-4 min-[1900px]:columns-3 min-[2500px]:columns-4">
      {eventos.map((evento, i) => (
        <li key={evento.id} className="md:mb-4 md:break-inside-avoid">
          <TarjetaAfiche
            id={evento.id}
            nombre={evento.nombre}
            fecha={formatearRangoCorto(evento.inicio, evento.fin)}
            href={rutasAdmin.evento(evento.id)}
            abierta={evento.calificacionHabilitada}
            destacada={eventos.length === 1}
            recorte={RECORTES[i % RECORTES.length]}
            alta={evento.calificacionHabilitada || evento.id === proximo?.id}
            accion={
              evento.rankingPublicado ? (
                <EnlaceContorno href={rutasAdmin.resultados(evento.id)}>Ver ranking</EnlaceContorno>
              ) : null
            }
          />
        </li>
      ))}
      <li className="md:mb-4 md:break-inside-avoid">
        <button
          type="button"
          onClick={onCrear}
          className="group/crear text-institucional relative isolate grid min-h-60 w-full place-content-center justify-items-center gap-2 p-6 text-center"
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
            className="absolute inset-0 -z-10 size-full"
          >
            <path
              d={BORDE_CREAR}
              fill="#FFFFFF"
              stroke="#0D2436"
              strokeWidth={2.6}
              strokeDasharray="7 6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={BORDE_CREAR}
              pathLength={1}
              fill="none"
              stroke="#E10600"
              strokeWidth={3.4}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="borde-dibujado"
            />
          </svg>
          <svg
            viewBox="0 0 48 48"
            aria-hidden
            className="size-16 transition-transform duration-300 group-hover/crear:-rotate-6 motion-reduce:transition-none"
          >
            <path
              d="M7 11.5c11.5-1 23-1 34 .2.8 9.6.6 19.2-.4 28.8-11 .9-22 .8-33-.3C6.6 30.6 6.5 21 7 11.5Z"
              fill="#FFC603"
              stroke="#0D2436"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M7.2 19c11.3.6 22.6.4 33.6-.3" stroke="#0D2436" strokeWidth="2.4" fill="none" />
            <path d="M15 6.5v8M33 6.3v8.4" stroke="#0D2436" strokeWidth="2.8" strokeLinecap="round" />
            <path
              d="M24.2 24.5c-.2 4.4-.1 8.8.2 13M17.8 31c4.3-.3 8.6-.2 12.8.2"
              stroke="#E10600"
              strokeWidth="3.4"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <span className="font-titulo text-h3">Crear evento</span>
          <span aria-hidden className="text-base">
            Otra noche para el carnaval
          </span>
        </button>
      </li>
    </ul>
  )
}
