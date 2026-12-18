import { RAIZ_EVENTOS } from "../../shared/api/keys"

export const eventosKeys = {
  todo: [...RAIZ_EVENTOS, "eventos"] as const,
  lista: () => [...eventosKeys.todo, "lista"] as const,
  detalle: (id: string) => [...eventosKeys.todo, "detalle", id] as const,
}
