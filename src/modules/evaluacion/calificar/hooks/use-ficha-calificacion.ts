"use client"

import { useQuery } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { estadoDeAgrupacion } from "../../shared/model/estado"
import { calificacionesQuery, criteriosQuery, fichaQuery } from "../api/queries"
import { puedeCalificar } from "../model/calificacion"

/** Orquesta las tres lecturas y deriva estado y permiso con el model. */
export function useFichaCalificacion(grupoId: string) {
  const cliente = supabaseNavegador()
  const criterios = useQuery(criteriosQuery(cliente))
  const ficha = useQuery(fichaQuery(cliente, grupoId))
  const calificaciones = useQuery(calificacionesQuery(cliente, grupoId))

  if (criterios.isError || ficha.isError || calificaciones.isError) return { estado: "error" as const }
  if (!criterios.data || !ficha.data || !calificaciones.data) return { estado: "cargando" as const }

  const estado = estadoDeAgrupacion({ descalificada: ficha.data.descalificada, calificaciones: calificaciones.data })
  return {
    estado: "listo" as const,
    criterios: criterios.data,
    ficha: ficha.data,
    calificaciones: calificaciones.data,
    vigente: calificaciones.data.find((c) => !c.anulada),
    estadoAgrupacion: estado,
    permiso: puedeCalificar({ calificacionHabilitada: ficha.data.evento.calificacionHabilitada, estado }),
  }
}
