import type { ReactNode } from "react"
import { CapaAfiche } from "./capa-afiche"

export function AvisoDescalificada({
  titulo,
  motivo,
  children,
}: {
  titulo: string
  motivo: ReactNode
  children?: ReactNode
}) {
  return (
    <section
      aria-labelledby="titulo-descalificada"
      className="relative isolate grid justify-items-center gap-3 overflow-hidden rounded-[1.6rem_2rem_1.4rem_1.8rem] border-[3px] border-[#0D2436] bg-white px-5 pt-8 pb-7 text-center shadow-[5px_6px_0_#E10600]"
    >
      <CapaAfiche id="mariposa-02" className="animate-vaiven absolute top-4 left-5 w-10 -rotate-12" />
      <CapaAfiche
        id="mariposa-07"
        className="animate-vaiven absolute right-6 bottom-5 w-9 rotate-12 [animation-delay:600ms]"
      />
      <span className="font-titulo -rotate-6 rounded-[0.6rem_0.9rem_0.5rem_0.8rem] border-[3px] border-[#E10600] px-4 py-1 text-xl tracking-wide text-[#E10600] shadow-[3px_3px_0_#0D2436]">
        Descalificada
      </span>
      <h2 id="titulo-descalificada" className="font-titulo text-h2">
        {titulo}
      </h2>
      <div className="w-full max-w-md rounded-[1rem_1.3rem_0.9rem_1.2rem] border-2 border-dashed border-[#0D2436] bg-[#FFC603]/25 px-4 py-3 text-left">
        <p className="w-fit text-sm font-bold underline decoration-[#E10600] decoration-2 underline-offset-4">Motivo</p>
        <p className="text-base font-semibold">{motivo}</p>
      </div>
      {children}
    </section>
  )
}
