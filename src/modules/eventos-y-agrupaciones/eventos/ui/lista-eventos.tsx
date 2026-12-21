"use client"

import { EnlaceContorno } from "@/shared/components/boton-contorno"
import { useState } from "react"
import { TarjetaCrear } from "@/shared/components/tarjeta-crear"
import { TarjetaAfiche } from "@/shared/components/tarjeta-afiche"
import type { ConsultaPrecargable } from "@/shared/components/enlace-precargado"
import { formatearRangoCorto } from "@/shared/lib/fechas"
import { rutasAdmin } from "../../rutas"
import { eventoProximo, type Evento } from "../model/evento"

/**
 * Móvil: una columna, como siempre. Escritorio: mampostería (2 columnas a 1366, 3 a 1920, 4 a 2560),
 * con el evento abierto o el próximo más alto y la foto con otro encuadre en cada boleta.
 */
export function ListaEventos({
  eventos,
  onCrear,
  consultas,
}: {
  eventos: readonly Evento[]
  onCrear: () => void
  /** Datos de la pantalla de cada evento, para abrirla ya cargada. */
  consultas?: (eventoId: string) => readonly ConsultaPrecargable[]
}) {
  const [hoy] = useState(() => new Date().toISOString().slice(0, 10))
  const proximo = eventoProximo(eventos, hoy)
  return (
    <ul className="grid gap-10 md:block md:columns-2 md:gap-10 min-[1900px]:columns-3 min-[2500px]:columns-4">
      {eventos.map((evento, i) => (
        <li key={evento.id} className="md:mb-10 md:break-inside-avoid">
          <TarjetaAfiche
            id={evento.id}
            nombre={evento.nombre}
            fecha={formatearRangoCorto(evento.inicio, evento.fin)}
            href={rutasAdmin.evento(evento.id)}
            consultas={consultas ? () => consultas(evento.id) : undefined}
            abierta={evento.calificacionHabilitada}
            destacada={eventos.length === 1}
            lugar={evento.lugar}
            imagen={evento.imagenUrl ? { src: evento.imagenUrl, alt: `Imagen de ${evento.nombre}` } : undefined}
            variante={i}
            alta={evento.calificacionHabilitada || evento.id === proximo?.id}
            accion={
              evento.rankingPublicado ? (
                <EnlaceContorno href={rutasAdmin.resultados(evento.id)}>Ver ranking</EnlaceContorno>
              ) : null
            }
          />
        </li>
      ))}
      <li className="md:mb-10 md:break-inside-avoid">
        <TarjetaCrear
          titulo="Crear evento"
          texto="Otra noche para el carnaval"
          onClick={onCrear}
          className="min-h-72 md:min-h-[26rem]"
          icono={
            <svg viewBox="0 0 48 48" aria-hidden className="size-24">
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
          }
        />
      </li>
    </ul>
  )
}
