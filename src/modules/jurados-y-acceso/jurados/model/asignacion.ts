import type { Jurado } from "./jurado"

/** Jurados que aún no están en el evento, para el selector de «Asignar». */
export const juradosSinAsignar = (todos: readonly Jurado[], asignados: readonly Jurado[]) => {
  const ids = new Set(asignados.map((j) => j.id))
  return todos.filter((j) => !ids.has(j.id))
}

/** El reglamento 2027 fija un jurado de 5 personas; menos es posible, pero se advierte. */
export const JURADOS_REGLAMENTO = 5

export function avisoComposicion(asignados: number) {
  if (asignados === JURADOS_REGLAMENTO) return null
  return `El reglamento prevé ${JURADOS_REGLAMENTO} jurados; este evento tiene ${asignados}.`
}
