import "server-only"
import type { RutaApi } from "@/platform/api/enrutador"
import { rutasAgrupaciones } from "./agrupaciones/api/servidor"
import { rutasCategorias } from "./categorias/api/servidor"
import { rutasEventos } from "./eventos/api/servidor"

/** Endpoints `/api` del módulo (entrada `server-only`). */
export const rutasApiEventos: RutaApi[] = [...rutasEventos, ...rutasCategorias, ...rutasAgrupaciones]
