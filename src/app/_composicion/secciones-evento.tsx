import { ClipboardCheck, LayoutDashboard, ListMusic, Trophy, Users } from "lucide-react"
import { ContadorCalificaciones } from "@/modules/evaluacion"
import { ContadorJurados } from "@/modules/jurados-y-acceso"
import { ContadorAgrupaciones, rutasAdmin, type SeccionEvento } from "@/modules/eventos-y-agrupaciones"

/** Pantallas del evento: cada módulo aporta su contador; aquí solo se componen. */
export function seccionesEvento(eventoId: string): SeccionEvento[] {
  return [
    { href: rutasAdmin.evento(eventoId), titulo: "Resumen", icono: <LayoutDashboard /> },
    {
      href: rutasAdmin.programa(eventoId),
      titulo: "Programa",
      icono: <ListMusic />,
      contador: <ContadorAgrupaciones eventoId={eventoId} />,
    },
    {
      href: rutasAdmin.juradosEvento(eventoId),
      titulo: "Jurados",
      icono: <Users />,
      contador: <ContadorJurados eventoId={eventoId} />,
    },
    {
      href: rutasAdmin.calificaciones(eventoId),
      titulo: "Calificaciones",
      icono: <ClipboardCheck />,
      contador: <ContadorCalificaciones eventoId={eventoId} />,
    },
    { href: rutasAdmin.resultados(eventoId), titulo: "Resultados", icono: <Trophy /> },
  ]
}
