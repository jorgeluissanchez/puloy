import Link from "next/link"
import { TarjetaAfiche } from "@/shared/components/tarjeta-afiche"
import { formatearRangoCorto } from "@/shared/lib/fechas"
import { Button } from "@/shared/ui/button"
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
      accion={
        evento.rankingPublicado ? (
          <Button variant="secondary" size="sm" render={<Link href={rutasEvaluacion.ranking(evento.id)} />}>
            Ver ranking
          </Button>
        ) : null
      }
    />
  )
}
