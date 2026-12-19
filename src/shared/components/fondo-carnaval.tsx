import type { CSSProperties } from "react"
import { CapaAfiche, type IdCapa } from "./capa-afiche"

/** Mariposas en los márgenes, fuera de la columna de trabajo. En móvil solo una, del mismo tamaño. */
const MARIPOSAS: { id: IdCapa; estilo: CSSProperties; giro: number; clase: string }[] = [
  { id: "mariposa-01", estilo: { right: "0.75rem", top: "5.25rem" }, giro: 8, clase: "w-11 md:w-14 2xl:w-20" },
  { id: "mariposa-05", estilo: { left: "1.5rem", top: "46%" }, giro: -6, clase: "hidden 2xl:block w-24" },
  { id: "mariposa-07", estilo: { right: "1.75rem", bottom: "12%" }, giro: 5, clase: "hidden xl:block w-16 2xl:w-24" },
  { id: "mariposa-10", estilo: { left: "2rem", top: "16%" }, giro: -8, clase: "hidden 2xl:block w-20" },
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
          className={`mariposas-flotan absolute ${m.clase}`}
          style={
            {
              ...m.estilo,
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
