import { juradosDelEventoQuery, ordenDeSalidaQuery, rankingQuery } from "./ranking"

/** Lo que lee la pantalla de resultados: para precargarla antes de navegar. */
export const consultasResultados = (eventoId: string) =>
  [rankingQuery(eventoId), ordenDeSalidaQuery(eventoId), juradosDelEventoQuery(eventoId)] as const
