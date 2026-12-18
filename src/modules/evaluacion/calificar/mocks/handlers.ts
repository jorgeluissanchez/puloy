import { http, HttpResponse } from "msw"
import { actorDe, datos, respuestaDeError } from "@/platform/backend-simulado"
import type { ArgumentosEnviar } from "../api/dto"
import { submitScore } from "./submit-score"

export const handlersCalificar = [
  http.post("*/rest/v1/rpc/submit_score", async ({ request }) => {
    const d = datos()
    try {
      return HttpResponse.json(submitScore(d, actorDe(request, d), (await request.json()) as ArgumentosEnviar))
    } catch (error) {
      return respuestaDeError(error)
    }
  }),
]
