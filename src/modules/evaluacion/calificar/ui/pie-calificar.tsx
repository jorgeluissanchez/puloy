import type { ReactNode } from "react"
import { BotonContorno } from "@/shared/components/boton-contorno"
import { BotonSello } from "@/shared/components/boton-sello"
import { cn } from "@/shared/lib/utils"
import { colorNota } from "./selector-nota"
import { TotalEnVivo } from "./total-en-vivo"

const FESTON = "M0 6 Q5 0 10 6 T20 6 T30 6 T40 6 T50 6 T60 6 T70 6 T80 6 T90 6 T100 6 V12 H0 Z"

/** Barra de calificar a la manera de carnaval: fija abajo en celular, placa flotante del ancho del contenido en escritorio. */
export function PieCalificar({
  notas,
  total,
  paso,
  enRevision,
  enviando,
  aviso,
  onAnterior,
  onSiguiente,
}: {
  notas: ReadonlyArray<number | null | undefined>
  total: number
  paso: number
  enRevision: boolean
  enviando: boolean
  aviso?: ReactNode
  onAnterior: () => void
  onSiguiente: () => void
}) {
  const calificados = notas.filter((nota) => nota !== null && nota !== undefined).length
  const faltan = notas.length - calificados
  const bloqueado = enRevision && faltan > 0
  return (
    <div data-pie-calificar className="fixed inset-x-0 bottom-0 z-40 md:bottom-4 md:px-6 lg:px-10">
      <svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden className="block h-3 w-full md:hidden">
        <path d={FESTON} fill="#0D2436" />
      </svg>
      <div className="mx-auto grid w-full gap-2 bg-[#0D2436] px-[max(1rem,env(safe-area-inset-left))] pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:max-w-2xl md:-rotate-[0.4deg] md:rounded-[1.6rem_1.2rem_1.5rem_1.1rem] md:border-[3px] md:border-[#0D2436] md:px-5 md:pt-3 md:pb-3 md:shadow-[5px_6px_0_#FFC603]">
        {aviso}
        <div className="flex items-center justify-between gap-3">
          <TotalEnVivo total={total} calificados={calificados} criterios={notas.length} />
          <ol aria-hidden className="flex items-end gap-1">
            {notas.map((nota, i) => {
              const conNota = nota !== null && nota !== undefined
              return (
                <li
                  key={i}
                  className={cn(
                    "h-5 w-3.5 border-2 border-white [clip-path:polygon(0_0,100%_0,100%_100%,50%_75%,0_100%)] md:h-6 md:w-4",
                    i === paso && "-translate-y-1",
                  )}
                  style={{ background: conNota ? colorNota(nota).fondo : "transparent" }}
                />
              )
            })}
          </ol>
        </div>
        {bloqueado ? (
          <p id="faltan-criterios" className="text-base font-bold text-[#FFC603]">
            {faltan === 1 ? "Te falta 1 criterio por calificar" : `Te faltan ${faltan} criterios por calificar`}
          </p>
        ) : null}
        <div className="grid grid-cols-2 gap-3">
          <BotonContorno onClick={onAnterior} disabled={paso === 0} className="px-4 disabled:opacity-80">
            Anterior
          </BotonContorno>
          {enRevision ? (
            <BotonSello
              type="submit"
              cargando={enviando}
              textoCargando="Enviando…"
              disabled={bloqueado}
              aria-describedby={bloqueado ? "faltan-criterios" : undefined}
              className="disabled:opacity-50 disabled:outline-none"
            >
              Enviar calificación
            </BotonSello>
          ) : (
            <BotonSello type="button" onClick={onSiguiente}>
              {paso === notas.length - 1 ? "Revisar" : "Siguiente"}
            </BotonSello>
          )}
        </div>
      </div>
    </div>
  )
}
