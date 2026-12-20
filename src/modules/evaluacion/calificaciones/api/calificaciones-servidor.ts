import type { ClienteDeRuta } from "@/platform/api/enrutador"
import { ordenarCalificaciones } from "../model/calificacion-admin"
import {
  calificacionAdminFilaSchema,
  criterioFilaSchema,
  grupoFilaSchema,
  SELECT_CALIFICACION_ADMIN,
  SELECT_GRUPO,
} from "./dto"
import { aCalificacionAdmin } from "./mapper"

/** Todas las calificaciones del evento (vigentes y anuladas). Solo el admin las ve todas (RLS). */
export async function leerCalificacionesEvento(cliente: ClienteDeRuta, eventoId: string) {
  const [grupos, criterios] = await Promise.all([
    cliente.from("groups").select(SELECT_GRUPO).eq("event_id", eventoId),
    cliente.from("criteria").select("id,name,weight,sort_order"),
  ])
  if (grupos.error) throw grupos.error
  if (criterios.error) throw criterios.error
  const porId = new Map(
    grupoFilaSchema
      .array()
      .parse(grupos.data)
      .map((g) => [g.id, g]),
  )
  if (porId.size === 0) return []
  const { data, error } = await cliente
    .from("scores")
    .select(SELECT_CALIFICACION_ADMIN)
    .in("group_id", [...porId.keys()])
  if (error) throw error
  const listaCriterios = criterioFilaSchema.array().parse(criterios.data)
  return ordenarCalificaciones(
    calificacionAdminFilaSchema
      .array()
      .parse(data)
      .flatMap((fila) => {
        const grupo = porId.get(fila.group_id)
        return grupo ? [aCalificacionAdmin(fila, grupo, listaCriterios)] : []
      }),
  )
}
