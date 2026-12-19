import type { IdCapa } from "@/shared/components/capa-afiche"

export { CapaAfiche, type IdCapa } from "@/shared/components/capa-afiche"

/**
 * Posiciones fijas alrededor del formulario (en % de la columna de marca), equilibradas a cada lado y con margen
 * del borde. Tamaños como en el afiche a pantalla completa (≈ 90–160 px a 1366); las \`escritorio\` solo
 * en pantallas anchas: en estrecho se quitan mariposas, no se achican.
 */
export const ORBITA: {
  id: IdCapa
  lado: "left" | "right"
  borde: string
  top: string
  ancho: string
  giro: number
  escritorio?: boolean
}[] = [
  { id: "mariposa-01", lado: "right", borde: "2.5%", top: "6%", ancho: "clamp(5rem,7.4vw,10rem)", giro: 8 },
  {
    id: "mariposa-06",
    lado: "right",
    borde: "2.5%",
    top: "42%",
    ancho: "clamp(4.5rem,6.6vw,8rem)",
    giro: -6,
    escritorio: true,
  },
  { id: "mariposa-07", lado: "right", borde: "2.5%", top: "72%", ancho: "clamp(5.5rem,8.6vw,11rem)", giro: 4 },
  { id: "mariposa-02", lado: "left", borde: "2.5%", top: "9%", ancho: "clamp(5rem,7.8vw,10rem)", giro: -4 },
  {
    id: "mariposa-05",
    lado: "left",
    borde: "2.5%",
    top: "44%",
    ancho: "clamp(5.5rem,8.4vw,11rem)",
    giro: 6,
    escritorio: true,
  },
  { id: "mariposa-10", lado: "left", borde: "2.5%", top: "78%", ancho: "clamp(4.5rem,6.6vw,8rem)", giro: -8 },
]

/** En vertical no hay escena: dos mariposas en las esquinas libres, junto al logo y al lema. */
export const ORBITA_VERTICAL: { id: IdCapa; lado: "left" | "right"; top: string; giro: number }[] = [
  { id: "mariposa-02", lado: "left", top: "4%", giro: -6 },
  { id: "mariposa-07", lado: "right", top: "86%", giro: 6 },
]
