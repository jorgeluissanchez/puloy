import "server-only"
import { ruta, type RutaApi } from "@/platform/api/enrutador"
import { leerEventoParaCalificar } from "./agrupaciones-del-evento/api/servidor"
import { leerAvanceJurados } from "./calificaciones/api/avance-servidor"
import { leerCalificacionesEvento } from "./calificaciones/api/calificaciones-servidor"
import { esquemaAnulacion } from "./calificaciones/model/calificacion-admin"
import { rutasCalificar } from "./calificar/api/servidor"
import { leerMisEventos } from "./mis-eventos/api/servidor"

/** Endpoints `/api` del módulo (entrada `server-only`). */
export const rutasApiEvaluacion: RutaApi[] = [
  ...rutasCalificar,

  ruta("GET", "/mis-eventos", async ({ supabase, requerir }) => {
    await requerir()
    return leerMisEventos(supabase)
  }),

  ruta("GET", "/mis-eventos/:id", async ({ supabase, requerir, param }) => {
    await requerir()
    return leerEventoParaCalificar(supabase, param("id"))
  }),

  /** RLS: el admin ve todas; un jurado, solo las suyas. */
  ruta("GET", "/eventos/:id/calificaciones", async ({ supabase, requerir, param }) => {
    await requerir()
    return leerCalificacionesEvento(supabase, param("id"))
  }),

  ruta("GET", "/eventos/:id/avance", async ({ supabase, requerir, param }) => {
    await requerir("admin")
    return leerAvanceJurados(supabase, param("id"))
  }),

  /** Anular deja la calificación anulada con motivo (`annul_score`); el jurado puede volver a calificar. */
  ruta("POST", "/calificaciones/:id/anulacion", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("admin")
    const { motivo } = await cuerpo(esquemaAnulacion)
    const { error } = await supabase.rpc("annul_score", { p_score_id: param("id"), p_reason: motivo })
    if (error) throw error
  }),
]
