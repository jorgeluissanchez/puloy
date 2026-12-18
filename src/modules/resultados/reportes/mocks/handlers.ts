import { http, HttpResponse } from "msw"
import { actorDe, datos, respuestaDeError } from "@/platform/backend-simulado"
import type { ArgumentosReporte } from "../api/dto"
import { getReportData } from "./get-report-data"

export const handlersReportes = [
  http.post("*/rest/v1/rpc/get_report_data", async ({ request }) => {
    const d = datos()
    try {
      return HttpResponse.json(getReportData(d, actorDe(request, d), (await request.json()) as ArgumentosReporte))
    } catch (error) {
      return respuestaDeError(error)
    }
  }),
]
