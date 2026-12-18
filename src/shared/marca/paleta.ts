/** Paleta oficial (manual de marca Carnaval de Barranquilla 2027). Espejo de `globals.css`. */
export const paleta = {
  tradicion: "#D10000",
  rio: "#429DE4",
  alegria: "#F7C800",
  sostenibilidad: "#3AA835",
  institucional: "#102335",
} as const

export type ColorMarca = keyof typeof paleta

/** Parejas texto/fondo que la UI usa. Todas deben pasar AA (4.5:1). */
export const parejasDeUso = [
  { uso: "Botón principal", fondo: paleta.tradicion, texto: "#FFFFFF" },
  { uso: "Aviso / pendiente", fondo: paleta.alegria, texto: paleta.institucional },
  { uso: "Información / enviada", fondo: paleta.rio, texto: paleta.institucional },
  { uso: "Éxito", fondo: paleta.sostenibilidad, texto: paleta.institucional },
  { uso: "Texto principal", fondo: "#FFFDF7", texto: paleta.institucional },
  { uso: "Modo oscuro", fondo: paleta.institucional, texto: "#F5F7FA" },
  { uso: "Acción destructiva", fondo: "#6B2A5E", texto: "#FFFFFF" },
] as const
