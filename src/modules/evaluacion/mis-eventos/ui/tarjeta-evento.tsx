import Link from "next/link"
import { BarraAvance } from "@/shared/components/barra-avance"
import { CapsulaFecha } from "@/shared/components/marca-carnaval"
import { formatearFecha } from "@/shared/lib/fechas"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { rutasEvaluacion } from "../../rutas"
import type { EventoDelJurado } from "../model/evento"

export function TarjetaEvento({ evento }: { evento: EventoDelJurado }) {
  return (
    <Card className="transition-transform duration-200 ease-out hover:-translate-y-0.5">
      <CardHeader className="gap-2">
        <CapsulaFecha texto={`${formatearFecha(evento.inicio)} – ${formatearFecha(evento.fin)}`} />
        <CardTitle className="font-titulo text-h2">
          <Link href={rutasEvaluacion.evento(evento.id)} className="hover:underline">
            {evento.nombre}
          </Link>
        </CardTitle>
        <p className="text-muted-foreground text-sm">{evento.lugar}</p>
      </CardHeader>
      <CardContent className="grid gap-2">
        <div className="flex justify-between text-sm">
          <span>{evento.calificacionHabilitada ? "Calificación abierta" : "Calificación cerrada"}</span>
          <span className="tabular-nums">
            {evento.avance.enviadas} de {evento.avance.total} calificadas
          </span>
        </div>
        <BarraAvance valor={evento.avance.enviadas} maximo={evento.avance.total} etiqueta="Avance" />
      </CardContent>
    </Card>
  )
}
