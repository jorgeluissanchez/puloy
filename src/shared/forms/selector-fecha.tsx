"use client"

import { Popover } from "@base-ui/react/popover"
import { useStore } from "@tanstack/react-form"
import { useState, type ReactNode } from "react"
import { aMascara, enmascarar, esIso, etiquetaDia, parsearMascara } from "@/shared/lib/calendario"
import { useHoy } from "@/shared/lib/use-hoy"
import { CalendarioTinta } from "./calendario-tinta"
import { Rotulado, useEstadoCampo, CLASE_CONTROL } from "./rotulado"

interface Props {
  etiqueta: string
  descripcion?: ReactNode
  /** Campo que guarda el inicio cuando este es el fin: fija el mínimo y la franja del rango. */
  inicioEn?: string
  /** Campo que guarda el fin cuando este es el inicio: dibuja la franja del rango. */
  finEn?: string
}

function IconoCalendario() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#0D2436"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-6"
    >
      <path d="M4.2 6.4c5.2-.6 10.4-.5 15.6.1.4 4.6.3 9.2-.2 13.8-5 .5-10 .4-15-.1-.6-4.6-.6-9.2-.4-13.8Z" />
      <path d="M4.4 10.6c5 .3 10.1.2 15.2-.1M8.4 3.6v4.6M15.6 3.4v4.8" />
      <path d="M8 14.4h.1M12 14.3h.1M16 14.5h.1M8.1 17.4h.1M12 17.5h.1" stroke="#E10600" strokeWidth={2.6} />
    </svg>
  )
}

/** Fecha con máscara dd/mm/aaaa y calendario propio (popover en escritorio, hoja inferior en móvil). */
export function SelectorFecha({ etiqueta, descripcion, inicioEn, finEn }: Props) {
  const { campo, errores, invalido, id } = useEstadoCampo<string>()
  const otro = useStore(campo.form.store, (s) => {
    const clave = inicioEn ?? finEn
    return clave ? ((s.values as Record<string, unknown>)[clave] as string | undefined) : undefined
  })
  const hoy = useHoy() ?? "2027-01-01"
  const [texto, setTexto] = useState(aMascara(campo.state.value))
  const [abierto, setAbierto] = useState(false)
  const valor = campo.state.value
  const visible = parsearMascara(texto) === valor || texto === "" ? aMascara(valor) || texto : texto
  const rango = inicioEn ? { inicio: otro, fin: valor } : { inicio: valor, fin: otro }

  const elegir = (iso: string) => {
    campo.handleChange(iso)
    setTexto(aMascara(iso))
    setAbierto(false)
  }

  return (
    <Rotulado id={id} etiqueta={etiqueta} descripcion={descripcion} invalido={invalido} errores={errores}>
      <input
        id={id}
        name={campo.name}
        inputMode="numeric"
        autoComplete="off"
        placeholder="dd/mm/aaaa"
        value={visible}
        onChange={(e) => {
          const t = enmascarar(e.target.value)
          setTexto(t)
          campo.handleChange(parsearMascara(t) ?? (t === "" ? "" : t))
        }}
        onBlur={campo.handleBlur}
        aria-invalid={invalido}
        aria-describedby={[invalido ? `${id}-error` : "", `${id}-legible`].filter(Boolean).join("")}
        className={`${CLASE_CONTROL} h-12 pr-12 tabular-nums`}
      />
      <span id={`${id}-legible`} className="sr-only">
        {esIso(valor) ? etiquetaDia(valor) : "Formato día, mes y año"}
      </span>
      <Popover.Root open={abierto} onOpenChange={setAbierto}>
        <Popover.Trigger
          aria-label={`Abrir calendario de ${etiqueta}`}
          className="absolute right-0 bottom-1 grid size-11 place-items-center rounded-full"
        >
          <IconoCalendario />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Backdrop className="fixed inset-0 z-[110] bg-[#0D2436]/40 sm:bg-transparent" />
          <Popover.Positioner
            side="bottom"
            align="end"
            sideOffset={8}
            collisionPadding={12}
            className="z-[120] max-sm:!fixed max-sm:!inset-x-0 max-sm:!top-auto max-sm:!bottom-0 max-sm:!left-0 max-sm:!transform-none"
          >
            <Popover.Popup
              aria-label={`Calendario de ${etiqueta}`}
              className="dialogo-sello w-full bg-white p-4 text-[#0D2436] shadow-[5px_6px_0_#0D2436] ring-[2.5px] ring-[#0D2436] outline-none max-sm:rounded-t-[1.8rem_1.4rem] max-sm:pb-[calc(1rem+env(safe-area-inset-bottom))] sm:w-80 sm:rounded-[1.6rem_1.2rem_1.8rem_1.3rem/1.3rem_1.7rem_1.2rem_1.8rem]"
            >
              <CalendarioTinta
                valor={valor}
                hoy={hoy}
                minimo={inicioEn ? otro : null}
                rango={rango}
                onElegir={elegir}
                onBorrar={() => elegir("")}
                onCerrar={() => setAbierto(false)}
              />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </Rotulado>
  )
}
