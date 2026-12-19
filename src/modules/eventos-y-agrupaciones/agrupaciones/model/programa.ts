/** Duración estimada de cada presentación y hora en que arranca la noche (el modelo no guarda horas). */
export const PROGRAMA = { inicio: "20:00", minutosPorAgrupacion: 15 } as const

const aMinutos = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(":").map(Number)
  return h * 60 + m
}

const aHora = (minutos: number) =>
  `${String(Math.floor(minutos / 60) % 24).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`

/** Hora estimada de salida de la posición `i` (0 = primera) de la noche. */
export const horaEstimada = (i: number, programa = PROGRAMA) =>
  aHora(aMinutos(programa.inicio) + i * programa.minutosPorAgrupacion)

/**
 * Posición (0–1) de «ahora» en la franja de una noche de `n` agrupaciones; null si la noche no está en curso.
 * `ahora` va como «YYYY-MM-DD» y «HH:MM» en hora local.
 */
export function posicionAhora(noche: string, n: number, ahora: { fecha: string; hora: string }, programa = PROGRAMA) {
  if (ahora.fecha !== noche || n === 0) return null
  const desde = aMinutos(programa.inicio)
  const t = (aMinutos(ahora.hora) - desde) / (n * programa.minutosPorAgrupacion)
  return t >= 0 && t <= 1 ? t : null
}
