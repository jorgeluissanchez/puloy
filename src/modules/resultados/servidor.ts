import "server-only"
import { supabaseServidor } from "@/platform/supabase/servidor"
import { obtenerEntradaReporte } from "./reportes/api/reporte"
import { esTipoReporte, nombreArchivo } from "./reportes/model/reporte"
import { generarPdf } from "./reportes/pages/generar-pdf"

/** Entrada pública de servidor del módulo (Route Handlers). Nunca se importa desde el cliente. */
export async function respuestaReporte(eventoId: string, tipo: string): Promise<Response> {
  if (!esTipoReporte(tipo)) return new Response("Reporte desconocido", { status: 404 })
  let entrada
  try {
    entrada = await obtenerEntradaReporte(await supabaseServidor(), eventoId)
  } catch {
    return new Response("Solo un administrador puede generar reportes.", { status: 403 })
  }
  const pdf = await generarPdf(tipo, entrada)
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${nombreArchivo(tipo, entrada.evento.nombre)}"`,
      "Cache-Control": "no-store",
    },
  })
}
