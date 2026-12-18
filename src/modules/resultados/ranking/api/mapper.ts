import type { RankingCategoria } from "../model/ranking"
import type { FilaRanking } from "./dto"

/** Las filas ya vienen ordenadas por categoría y puesto: se agrupan sin reordenar. */
export function aRankingPorCategoria(filas: readonly FilaRanking[]): RankingCategoria[] {
  const categorias = new Map<string, RankingCategoria>()
  for (const f of filas) {
    const categoria = categorias.get(f.category_id) ?? { id: f.category_id, nombre: f.category_name, puestos: [] }
    categoria.puestos.push({
      grupoId: f.group_id,
      nombre: f.group_name,
      puntaje: f.average,
      jurados: f.jurors_count,
      puesto: f.position,
      empate: f.is_tie,
    })
    categorias.set(f.category_id, categoria)
  }
  return [...categorias.values()]
}
