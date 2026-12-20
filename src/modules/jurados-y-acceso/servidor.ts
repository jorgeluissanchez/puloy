import "server-only"
import type { RutaApi } from "@/platform/api/enrutador"
import { rutasAuth } from "./iniciar-sesion/api/servidor"
import { rutasJurados } from "./jurados/api/servidor"

/** Endpoints `/api` del módulo (entrada `server-only`). */
export const rutasApiJurados: RutaApi[] = [...rutasAuth, ...rutasJurados]
