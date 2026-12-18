import { respuestaReporte } from "@/modules/resultados/servidor"

export async function GET(_peticion: Request, { params }: RouteContext<"/admin/eventos/[id]/reportes/[tipo]">) {
  const { id, tipo } = await params
  return respuestaReporte(id, tipo)
}
