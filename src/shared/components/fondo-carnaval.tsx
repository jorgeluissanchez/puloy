import type { CSSProperties } from "react"
import { CapaAfiche, type IdCapa } from "./capa-afiche"

// Borde de la columna del marco (max-w-[96rem]): las mariposas viven solo fuera de ella.
const MARGEN = "calc(50% - 48rem - var(--ancho) - 1.5rem)"

/**
 * Mariposas en los márgenes libres, nunca sobre la columna de contenido: solo aparecen cuando el viewport
 * deja sitio a los lados (≥ 1760 px). En móvil y portátiles no hay margen, así que no hay mariposas.
 */
const MARIPOSAS: { id: IdCapa; estilo: CSSProperties; giro: number; ancho: string; clase: string }[] = [
  { id: "mariposa-01", estilo: { right: MARGEN, top: "7rem" }, giro: 8, ancho: "4.5rem", clase: "min-[1760px]:block" },
  { id: "mariposa-05", estilo: { left: MARGEN, top: "46%" }, giro: -6, ancho: "5.5rem", clase: "min-[1760px]:block" },
  { id: "mariposa-07", estilo: { right: MARGEN, bottom: "12%" }, giro: 5, ancho: "5rem", clase: "min-[1760px]:block" },
  { id: "mariposa-10", estilo: { left: MARGEN, top: "16%" }, giro: -8, ancho: "4.5rem", clase: "min-[1900px]:block" },
]

/**
 * Fondo blanco con los garabatos del afiche asomando por dos esquinas y mariposas aleteando en los márgenes.
 * Fijo detrás del contenido; no intercepta toques ni cambia el layout.
 */
export function FondoCarnaval() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-white [@media(max-height:500px)]:[&>img:nth-child(-n+2)]:opacity-35"
    >
      <CapaAfiche
        id="garabatos"
        className="fondo-garabatos absolute -top-[18%] -right-[30%] w-[min(26rem,70vw)] rotate-180 opacity-50 md:-top-[12rem] md:-right-[12rem] md:w-[28rem] md:opacity-55 2xl:w-[36rem]"
      />
      <CapaAfiche
        id="garabatos"
        className="fondo-garabatos absolute -bottom-[16%] -left-[34%] w-[min(24rem,66vw)] opacity-50 md:-bottom-[12rem] md:-left-[13rem] md:w-[28rem] md:opacity-55 2xl:w-[36rem]"
      />
      {MARIPOSAS.map((m, n) => (
        <CapaAfiche
          key={m.id}
          id={m.id}
          className={`mariposas-flotan absolute hidden w-(--ancho) ${m.clase}`}
          style={
            {
              ...m.estilo,
              "--ancho": m.ancho,
              rotate: `${m.giro}deg`,
              "--vuelo": `${9 + n * 1.6}s`,
              "--vuelo-retraso": `${-n * 1.7}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
