/** API pública del módulo `resultados`. */
import { handlersReportes } from "./reportes/mocks/handlers"
import { handlersRanking } from "./ranking/mocks/handlers"

export { consultasResultados } from "./ranking/api/consultas"
export { PanelRanking } from "./ranking/pages/panel-ranking"
export { PanelReportes } from "./reportes/pages/panel-reportes"
export { RankingJuradoPage } from "./ranking/pages/ranking-jurado-page"
export { RAIZ_RESULTADOS } from "./shared/api/keys"

export const handlersResultados = [...handlersRanking, ...handlersReportes]
