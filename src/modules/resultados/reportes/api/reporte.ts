import type { ClienteSupabase } from "@/platform/supabase"
import { datosReporteSchema, type ArgumentosReporte } from "./dto"
import { aEntradaReporte } from "./mapper"

/** Lee `get_report_data` con la sesión de quien pide: la base rechaza a quien no es admin. */
export async function obtenerEntradaReporte(cliente: Pick<ClienteSupabase, "rpc">, eventoId: string) {
  const args: ArgumentosReporte = { p_event_id: eventoId }
  const { data, error } = await cliente.rpc("get_report_data", args)
  if (error) throw error
  return aEntradaReporte(datosReporteSchema.parse(data))
}
