import "server-only"
import { crearEnrutador } from "@/platform/api/enrutador"
import { rutasArchivos } from "@/platform/archivos/servidor"
import { rutasApiEvaluacion } from "@/modules/evaluacion/servidor"
import { rutasApiEventos } from "@/modules/eventos-y-agrupaciones/servidor"
import { rutasApiJurados } from "@/modules/jurados-y-acceso/servidor"
import { rutasApiResultados } from "@/modules/resultados/servidor"

/** Todos los endpoints de `/api` (BFF). Mapa completo en docs/arquitectura-api.md. */
export const enrutarApi = crearEnrutador([
  ...rutasApiJurados,
  ...rutasApiEventos,
  ...rutasApiEvaluacion,
  ...rutasApiResultados,
  ...rutasArchivos,
])
