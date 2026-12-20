import { handlersAuth, handlersRest, handlersStorage } from "@/platform/backend-simulado"
import { handlersResultados } from "@/modules/resultados"
import { handlersEvaluacion } from "@/modules/evaluacion"

/** Supabase simulado completo: Auth, Storage, PostgREST genéricos y las RPC de cada módulo. */
export const handlers = [
  ...handlersAuth,
  ...handlersStorage,
  ...handlersEvaluacion,
  ...handlersResultados,
  ...handlersRest,
]
