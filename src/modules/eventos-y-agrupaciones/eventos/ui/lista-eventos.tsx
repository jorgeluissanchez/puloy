import Link from "next/link"
import { TarjetaAfiche } from "@/shared/components/tarjeta-afiche"
import { formatearRangoCorto } from "@/shared/lib/fechas"
import { Button } from "@/shared/ui/button"
import { rutasAdmin } from "../../rutas"
import type { Evento } from "../model/evento"

export function ListaEventos({ eventos }: { eventos: readonly Evento[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {eventos.map((evento) => (
        <li key={evento.id} className="only:col-span-full">
          <TarjetaAfiche
            id={evento.id}
            nombre={evento.nombre}
            fecha={formatearRangoCorto(evento.inicio, evento.fin)}
            href={rutasAdmin.evento(evento.id)}
            abierta={evento.calificacionHabilitada}
            destacada={eventos.length === 1}
            accion={
              evento.rankingPublicado ? (
                <Button variant="secondary" size="sm" render={<Link href={rutasAdmin.resultados(evento.id)} />}>
                  Ver ranking
                </Button>
              ) : null
            }
          />
        </li>
      ))}
    </ul>
  )
}
