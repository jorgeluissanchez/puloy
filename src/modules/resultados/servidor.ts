import "server-only"
import { ruta, type RutaApi } from "@/platform/api/enrutador"
import { rutasRanking } from "./ranking/api/servidor"
import { obtenerEntradaReporte } from "./reportes/api/reporte"
import { esTipoReporte, nombreArchivo } from "./reportes/model/reporte"
import { generarPdf } from "./reportes/pages/generar-pdf"

/** Endpoints `/api` del módulo (entrada `server-only`). */
export const rutasApiResultados: RutaApi[] = [
  ...rutasRanking,

  /** PDF de resultados o ganadores. `get_report_data` rechaza a quien no es admin. */
  ruta("GET", "/eventos/:id/reportes/:tipo", async ({ supabase, requerir, param }) => {
    await requerir("admin")
    const tipo = param("tipo")
    if (!esTipoReporte(tipo)) return new Response("Reporte desconocido", { status: 404 })
    const entrada = await obtenerEntradaReporte(supabase, param("id"))
    const pdf = await generarPdf(tipo, entrada)
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${nombreArchivo(tipo, entrada.evento.nombre)}"`,
      },
    })
  }),
]
