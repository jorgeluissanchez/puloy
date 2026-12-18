export const NOTA_MINIMA = 0
export const NOTA_MAXIMA = 9

export interface Criterio {
  id: string
  nombre: string
  descripcion: string
  peso: number
  orden: number
}

export type Notas = Partial<Record<string, number | null>>

export function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100
}

/** Puntaje ponderado sobre 100: Σ(nota × peso) / 9. Misma fórmula que `submit_score` en la base. */
export function calcularPuntaje(criterios: readonly Criterio[], notas: Notas): number {
  const suma = criterios.reduce((total, criterio) => total + (notas[criterio.id] ?? 0) * criterio.peso, 0)
  return redondear2(suma / NOTA_MAXIMA)
}

export function notasCompletas(criterios: readonly Criterio[], notas: Notas): boolean {
  return criterios.every((criterio) => typeof notas[criterio.id] === "number")
}
