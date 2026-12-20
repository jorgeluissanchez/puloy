import { EnlaceContorno } from "@/shared/components/boton-contorno"
import { TarjetaAfiche } from "@/shared/components/tarjeta-afiche"
import { formatearRangoCorto } from "@/shared/lib/fechas"
import { rutasEvaluacion } from "../../rutas"
import type { EventoDelJurado } from "../model/evento"

export function TarjetaEvento({ evento }: { evento: EventoDelJurado }) {
  return (
    <TarjetaAfiche
      id={evento.id}
      nombre={evento.nombre}
      fecha={formatearRangoCorto(evento.inicio, evento.fin)}
      href={rutasEvaluacion.evento(evento.id)}
      abierta={evento.calificacionHabilitada}
      lugar={evento.lugar}
      imagen={evento.imagenUrl ? { src: evento.imagenUrl, alt: `Imagen de ${evento.nombre}` } : undefined}
      accion={
        evento.rankingPublicado ? (
          <EnlaceContorno href={rutasEvaluacion.ranking(evento.id)}>Ver ranking</EnlaceContorno>
        ) : null
      }
    />
  )
}
