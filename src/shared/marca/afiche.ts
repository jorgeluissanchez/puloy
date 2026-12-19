/** Fills reales del SVG del afiche (capas en public/ilustraciones/afiche). Los colores vivos de toda la UI ilustrada. */
export const AFICHE = {
  rojo: "#FE0405",
  amarillo: "#FFC603",
  azul: "#01B1EE",
  verde: "#01A934",
  noche: "#0D2436",
} as const

/** Rojo para rellenos que llevan texto blanco: el del afiche apenas baja el tono para pasar AA (4,9:1). */
export const ROJO_CON_TEXTO = "#E10600"

export interface Tinta {
  fondo: string
  texto: string
}

/** Fondo vivo + texto con contraste AA (blanco sobre rojo y noche; noche sobre amarillo, azul y verde). */
export const TINTAS: readonly Tinta[] = [
  { fondo: ROJO_CON_TEXTO, texto: "#FFFFFF" },
  { fondo: AFICHE.amarillo, texto: AFICHE.noche },
  { fondo: AFICHE.azul, texto: AFICHE.noche },
  { fondo: AFICHE.verde, texto: AFICHE.noche },
] as const
