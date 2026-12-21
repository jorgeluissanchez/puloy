import type { ReactNode } from "react"
import { cn } from "@/shared/lib/utils"

const TONOS = {
  aviso: { sombra: "shadow-[4px_4px_0_#FFC603]", sello: "bg-[#FFC603] text-[#0D2436]", signo: "!" },
  alerta: { sombra: "shadow-[4px_4px_0_#E10600]", sello: "bg-[#E10600] text-white", signo: "!" },
  info: { sombra: "shadow-[4px_4px_0_#01B1EE]", sello: "bg-[#01B1EE] text-[#0D2436]", signo: "i" },
} as const

/** Aviso corto de tinta: borde a mano, sombra de color y un sello con el signo. */
export function AvisoTinta({
  titulo,
  children,
  tono = "aviso",
}: {
  titulo?: string
  children: ReactNode
  tono?: keyof typeof TONOS
}) {
  const t = TONOS[tono]
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-[1.1rem_1.5rem_1rem_1.4rem] border-[3px] border-[#0D2436] bg-white px-4 py-3",
        t.sombra,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "font-titulo grid size-8 shrink-0 -rotate-6 place-items-center rounded-[0.6rem_0.8rem_0.5rem_0.7rem] border-2 border-[#0D2436] text-lg",
          t.sello,
        )}
      >
        {t.signo}
      </span>
      <div className="grid gap-0.5 pt-0.5">
        {titulo ? <p className="font-titulo text-lg leading-tight">{titulo}</p> : null}
        <div className="text-base font-semibold">{children}</div>
      </div>
    </div>
  )
}
