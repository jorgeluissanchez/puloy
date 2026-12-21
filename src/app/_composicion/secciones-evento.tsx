"use client"

import { createContext, use, type ReactNode } from "react"
import { ClipboardCheck, LayoutDashboard, ListMusic, Trophy, Users } from "lucide-react"
import {
  consultasCalificaciones,
  consultasResumen,
  ContadorCalificaciones,
  PanelCalificaciones,
  PanelResumen,
} from "@/modules/evaluacion"
import { consultasJuradosEvento, ContadorJurados, PanelJuradosEvento } from "@/modules/jurados-y-acceso"
import {
  consultasEvento,
  consultasPrograma,
  ContadorAgrupaciones,
  EstadoEvento,
  EventoLayout,
  PanelAgrupaciones,
  PanelCategorias,
  rutasAdmin,
  type SeccionEvento,
} from "@/modules/eventos-y-agrupaciones"
import { consultasResultados, PanelRanking, PanelReportes } from "@/modules/resultados"

/** Pantallas del evento: cada módulo aporta su contador; aquí solo se componen. */
export function seccionesEvento(eventoId: string): SeccionEvento[] {
  return [
    {
      href: rutasAdmin.evento(eventoId),
      titulo: "Resumen",
      icono: <LayoutDashboard />,
      consultas: () => [...consultasEvento(eventoId), ...consultasResumen(eventoId)],
    },
    {
      href: rutasAdmin.programa(eventoId),
      titulo: "Programa",
      icono: <ListMusic />,
      contador: <ContadorAgrupaciones eventoId={eventoId} />,
      consultas: () => consultasPrograma(eventoId),
    },
    {
      href: rutasAdmin.juradosEvento(eventoId),
      titulo: "Jurados",
      icono: <Users />,
      contador: <ContadorJurados eventoId={eventoId} />,
      consultas: () => consultasJuradosEvento(eventoId),
    },
    {
      href: rutasAdmin.calificaciones(eventoId),
      titulo: "Calificaciones",
      icono: <ClipboardCheck />,
      contador: <ContadorCalificaciones eventoId={eventoId} />,
      consultas: () => consultasCalificaciones(eventoId),
    },
    {
      href: rutasAdmin.resultados(eventoId),
      titulo: "Resultados",
      icono: <Trophy />,
      consultas: () => consultasResultados(eventoId),
    },
  ]
}

const EventoActual = createContext("")

/** Marco del evento con sus secciones: en cliente, porque cada sección lleva las consultas que precarga. */
export function EventoConSecciones({ eventoId, children }: { eventoId: string; children: ReactNode }) {
  return (
    <EventoActual value={eventoId}>
      <EventoLayout eventoId={eventoId} secciones={seccionesEvento(eventoId)}>
        {children}
      </EventoLayout>
    </EventoActual>
  )
}

export type PantallaDelEvento = "resumen" | "programa" | "jurados" | "calificaciones" | "resultados"

/**
 * Pantalla de una sección: toma el evento del marco (ya resuelto) y no espera `params` en el servidor.
 * Así la navegación entre secciones no pasa por un hueco dinámico vacío: los datos ya precargados se ven al instante.
 */
export function PantallaEvento({ pantalla }: { pantalla: PantallaDelEvento }) {
  const id = use(EventoActual)
  switch (pantalla) {
    case "resumen":
      return (
        <div className="grid gap-8">
          <PanelResumen eventoId={id} />
          <EstadoEvento eventoId={id} />
        </div>
      )
    case "programa":
      return (
        <div className="grid gap-10">
          <PanelAgrupaciones eventoId={id} />
          <PanelCategorias eventoId={id} />
        </div>
      )
    case "jurados":
      return <PanelJuradosEvento eventoId={id} />
    case "calificaciones":
      return <PanelCalificaciones eventoId={id} />
    case "resultados":
      return (
        <div className="grid gap-10">
          <PanelRanking eventoId={id} />
          <PanelReportes eventoId={id} />
        </div>
      )
  }
}
