import type { Evento, EventoValido } from "../model/evento"
import type { EventoEscritura, EventoFila } from "./dto"

export const aEvento = (f: EventoFila): Evento => ({
  id: f.id,
  nombre: f.name,
  inicio: f.starts_on,
  fin: f.ends_on,
  lugar: f.venue,
  descripcion: f.description ?? "",
  calificacionHabilitada: f.scoring_enabled,
  rankingPublicado: f.ranking_published,
})

export const aEscritura = (e: EventoValido): EventoEscritura => ({
  name: e.nombre,
  starts_on: e.inicio,
  ends_on: e.fin,
  venue: e.lugar,
  description: e.descripcion || null,
})
