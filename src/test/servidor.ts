import { setupServer } from "msw/node"
import { handlers } from "@/app/_composicion/handlers"
import { handlerApi } from "./api"

/** `/api` (el BFF real) y, detrás, el Supabase simulado: un solo contrato para demo, tests y e2e. */
export const servidor = setupServer(handlerApi, ...handlers)
