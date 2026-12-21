import { avanceJuradosQuery } from "./avance"
import { calificacionesEventoQuery } from "./calificaciones"

/** Lo que leen las pantallas de este módulo: para precargarlas antes de navegar. */
export const consultasResumen = (eventoId: string) => [avanceJuradosQuery(eventoId)] as const
export const consultasCalificaciones = (eventoId: string) => [calificacionesEventoQuery(eventoId)] as const
