import { Figtree } from "next/font/google"
import localFont from "next/font/local"

/** Títulos: Alegría (fuente oficial de la marca 2027). Solo display; nunca cuerpo ni formularios. */
export const alegria = localFont({
  src: "./fuentes/alegria.ttf",
  variable: "--fuente-alegria",
  display: "swap",
})

/** Cuerpo: Figtree, sustituto libre de Volkswagen Serial hasta tener la licencia (ADR 0007). */
export const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--fuente-figtree",
  display: "swap",
})

export const clasesFuentes = `${alegria.variable} ${figtree.variable}`
