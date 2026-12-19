/** Texto de cuánto falta para el evento, comparando fechas ISO (AAAA-MM-DD) en UTC. */
export function cuentaRegresiva(inicio: string, fin: string, hoy: string): string {
  const dias = Math.round((Date.parse(`${inicio}T00:00:00Z`) - Date.parse(`${hoy}T00:00:00Z`)) / 86_400_000)
  if (hoy > fin) return "Ya pasó"
  if (dias <= 0) return "Es esta noche"
  if (dias === 1) return "Falta 1 día"
  return `Faltan ${dias} días`
}
