import type { AgrupacionAdmin, AgrupacionValida, Representante } from "../model/agrupacion"
import type { AgrupacionFila, FichaFila } from "./dto"

export const aAgrupacion = (f: AgrupacionFila): AgrupacionAdmin => ({
  id: f.id,
  nombre: f.name,
  orden: f.performance_order,
  noche: f.performance_night,
  integrantes: f.members_count,
  categoria: { id: f.category.id, nombre: f.category.name },
  descalificada: f.disqualified_at !== null,
  motivoDescalificacion: f.disqualification_reason,
  calificaciones: f.scores.length,
  jurados: f.scores.map((s) => s.juror?.full_name).filter((n): n is string => !!n),
})

export interface FichaAdmin {
  agrupacion: AgrupacionAdmin
  representante: Representante | null
  evento: { id: string; nombre: string; inicio: string; fin: string }
}

export const aFicha = (f: FichaFila): FichaAdmin => ({
  agrupacion: aAgrupacion(f),
  representante: f.group_contacts
    ? {
        nombre: f.group_contacts.rep_name,
        correo: f.group_contacts.rep_email ?? "",
        telefono: f.group_contacts.rep_phone ?? "",
      }
    : null,
  evento: { id: f.event.id, nombre: f.event.name, inicio: f.event.starts_on, fin: f.event.ends_on },
})

export const aEscrituraGrupo = (a: AgrupacionValida) => ({
  name: a.nombre,
  category_id: a.categoriaId,
  performance_night: a.noche,
  performance_order: a.orden,
  members_count: a.integrantes,
})

export const aEscrituraContacto = (grupoId: string, a: AgrupacionValida) =>
  a.representanteNombre
    ? {
        group_id: grupoId,
        rep_name: a.representanteNombre,
        rep_email: a.representanteCorreo || null,
        rep_phone: a.representanteTelefono || null,
      }
    : null
