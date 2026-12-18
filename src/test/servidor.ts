import { setupServer } from "msw/node"
import { handlers } from "@/app/_composicion/handlers"

/** Mismos handlers que el navegador: un solo contrato para demo, tests y e2e. */
export const servidor = setupServer(...handlers)
