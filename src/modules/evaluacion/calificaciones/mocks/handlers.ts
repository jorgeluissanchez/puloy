import { http, HttpResponse } from "msw"
import { actorDe, datos, respuestaDeError } from "@/platform/backend-simulado"
import type { ArgumentosAnular } from "../api/dto"
import { annulScore } from "./annul-score"

export const handlersCalificaciones = [
  http.post("*/rest/v1/rpc/annul_score", async ({ request }) => {
    const d = datos()
    try {
      annulScore(d, actorDe(request, d), (await request.json()) as ArgumentosAnular)
      return new HttpResponse(null, { status: 204 })
    } catch (error) {
      return respuestaDeError(error)
    }
  }),
]
