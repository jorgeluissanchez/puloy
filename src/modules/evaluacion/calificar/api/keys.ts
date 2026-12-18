import { RAIZ_EVALUACION } from "../../shared/api/keys"

/** Única fuente de query keys de «calificar». Invalidar `todo` refresca ficha, criterios y calificaciones. */
export const calificarKeys = {
  todo: [...RAIZ_EVALUACION, "calificar"] as const,
  criterios: () => [...calificarKeys.todo, "criterios"] as const,
  ficha: (grupoId: string) => [...calificarKeys.todo, "ficha", grupoId] as const,
  calificaciones: (grupoId: string) => [...calificarKeys.todo, "calificaciones", grupoId] as const,
}
