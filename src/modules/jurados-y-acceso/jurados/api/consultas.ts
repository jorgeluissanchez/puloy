import { avanceJuradosQuery, juradosDelEventoQuery, juradosQuery } from "./jurados"

/** Lo que lee la pantalla de jurados del evento: para precargarla antes de navegar. */
export const consultasJuradosEvento = (eventoId: string) =>
  [juradosQuery(), juradosDelEventoQuery(eventoId), avanceJuradosQuery(eventoId)] as const
