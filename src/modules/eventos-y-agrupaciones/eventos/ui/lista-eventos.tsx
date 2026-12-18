import Link from "next/link"
import { CapsulaFecha } from "@/shared/components/marca-carnaval"
import { formatearFecha } from "@/shared/lib/fechas"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { rutasAdmin } from "../../rutas"
import type { Evento } from "../model/evento"

export function ListaEventos({ eventos }: { eventos: readonly Evento[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {eventos.map((evento) => (
        <li key={evento.id}>
          <Card>
            <CardHeader className="gap-2">
              <CapsulaFecha texto={`${formatearFecha(evento.inicio)} – ${formatearFecha(evento.fin)}`} />
              <CardTitle className="font-titulo text-h2">
                <Link href={rutasAdmin.evento(evento.id)} className="hover:underline">
                  {evento.nombre}
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground grid gap-1 text-sm">
              <span>{evento.lugar}</span>
              <span>
                {evento.calificacionHabilitada ? "Calificación abierta" : "Calificación cerrada"} ·{" "}
                {evento.rankingPublicado ? "Ranking publicado" : "Ranking sin publicar"}
              </span>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  )
}
