import { http, HttpResponse } from "msw"
import { actorDe, datos, respuestaDeError } from "@/platform/backend-simulado"
import type { ArgumentosRanking } from "../api/dto"
import { getRanking } from "./get-ranking"

export const handlersRanking = [
  http.post("*/rest/v1/rpc/get_ranking", async ({ request }) => {
    const d = datos()
    try {
      return HttpResponse.json(getRanking(d, actorDe(request, d), (await request.json()) as ArgumentosRanking))
    } catch (error) {
      return respuestaDeError(error)
    }
  }),
]
