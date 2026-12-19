/** API pública del módulo `evaluacion`. Desde fuera solo se importa este fichero. */
import { handlersCalificaciones } from "./calificaciones/mocks/handlers"
import { handlersCalificar } from "./calificar/mocks/handlers"

export { EventoJuradoPage } from "./agrupaciones-del-evento/pages/evento-jurado-page"
export { PanelCalificaciones } from "./calificaciones/pages/panel-calificaciones"
export { ContadorCalificaciones } from "./calificaciones/pages/contador-calificaciones"
export { PanelResumen } from "./calificaciones/pages/panel-resumen"
export { CalificarPage } from "./calificar/pages/calificar-page"
export { MisEventosPage } from "./mis-eventos/pages/mis-eventos-page"
export { rutasEvaluacion } from "./rutas"
export { InsigniaEstado } from "./shared/ui/insignia-estado"
export { RAIZ_EVALUACION } from "./shared/api/keys"
export type { EstadoAgrupacion } from "./shared/model/estado"

export const handlersEvaluacion = [...handlersCalificar, ...handlersCalificaciones]
