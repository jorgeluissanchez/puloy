import { handlersAuth, handlersRest } from "@/platform/backend-simulado"
import { handlersResultados } from "@/modules/resultados"
import { handlersEvaluacion } from "@/modules/evaluacion"

/** Backend simulado completo: Auth + PostgREST genéricos y las RPC de cada módulo. */
export const handlers = [...handlersAuth, ...handlersEvaluacion, ...handlersResultados, ...handlersRest]
