"use client"

import { Select } from "@base-ui/react/select"
import type { ReactNode } from "react"
import { TrazoChulito } from "@/shared/components/trazos"
import { cn } from "@/shared/lib/utils"

export interface OpcionTinta {
  valor: string
  etiqueta: string
  icono?: ReactNode
}

const MARCO = "M3 3.4 Q50 1.6 97.4 2.8 Q98.8 50 97.6 97.2 Q50 98.6 2.6 97.4 Q1.4 50 3 3.4Z"

/**
 * Select con la voz del afiche: disparador sin caja (lo envuelve Rotulado), flecha dibujada que gira y lista
 * en placa de tinta con sombra de bloque; en celular, hoja inferior. Teclado, typeahead y role=listbox: Base UI.
 */
export function SelectTinta({
  id,
  valor,
  onCambiar,
  onBlur,
  opciones,
  placeholder = "Selecciona…",
  invalido = false,
  disabled = false,
  describedBy,
  className,
}: {
  id: string
  valor: string
  onCambiar: (valor: string) => void
  onBlur?: () => void
  opciones: readonly OpcionTinta[]
  placeholder?: string
  invalido?: boolean
  disabled?: boolean
  describedBy?: string
  className?: string
}) {
  const elegida = opciones.find((o) => o.valor === valor)
  return (
    <Select.Root
      value={valor === "" ? null : valor}
      onValueChange={(nuevo) => onCambiar((nuevo as string | null) ?? "")}
      onOpenChange={(abierto) => (abierto ? undefined : onBlur?.())}
      disabled={disabled}
      items={opciones.map((o) => ({ value: o.valor, label: o.etiqueta }))}
    >
      <Select.Trigger
        id={id}
        aria-invalid={invalido || undefined}
        aria-describedby={describedBy}
        className={cn(
          "group/select text-institucional flex h-12 w-full cursor-pointer items-center gap-2 bg-transparent pr-1 text-left text-lg font-semibold outline-none",
          "disabled:cursor-not-allowed disabled:opacity-60",
          className,
        )}
      >
        {elegida?.icono ? <span className="inline-grid shrink-0">{elegida.icono}</span> : null}
        <span className={cn("min-w-0 flex-1 truncate", !elegida && "text-muted-foreground/80")}>
          {elegida ? elegida.etiqueta : placeholder}
        </span>
        <Select.Icon className="shrink-0 transition-transform duration-200 group-data-[popup-open]/select:rotate-180 motion-reduce:transition-none">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0D2436"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="size-6"
          >
            <path d="M5.2 9.4c2.3 1.8 4.4 3.9 6.6 6 2.2-2.4 4.4-4.6 7-6.6" />
          </svg>
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          alignItemWithTrigger={false}
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className={cn(
            "z-[120] outline-none",
            "max-sm:!fixed max-sm:!top-auto max-sm:!right-2 max-sm:!bottom-[calc(0.5rem+env(safe-area-inset-bottom))] max-sm:!left-2 max-sm:!transform-none",
          )}
        >
          <Select.Popup className="menu-tinta text-institucional relative isolate max-h-[min(var(--available-height),24rem)] min-w-(--anchor-width) flex flex-col overflow-hidden px-2 py-2 outline-none max-sm:max-h-[60dvh] max-sm:min-w-0">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible"
            >
              <path d={MARCO} transform="translate(1.6 2.4)" fill="#0D2436" />
              <path
                d={MARCO}
                fill="#FFFFFF"
                stroke="#0D2436"
                strokeWidth={2.5}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <Select.List className="grid min-h-0 overflow-y-auto overscroll-contain">
              {opciones.map((o) => (
                <Select.Item
                  key={o.valor}
                  value={o.valor}
                  className="item-tinta relative isolate flex min-h-12 cursor-pointer items-center gap-3 px-3 py-2 text-base font-semibold outline-none select-none"
                >
                  <svg
                    viewBox="0 0 100 40"
                    preserveAspectRatio="none"
                    aria-hidden
                    className="item-tinta-placa pointer-events-none absolute inset-x-0 inset-y-1 -z-10 h-[calc(100%-0.5rem)] w-full"
                  >
                    <path
                      d="M2 8C30 3 66 4.5 97.5 6.5 99 17 98.6 26 97 34 66 37.5 34 36.8 3 34.5 1.2 25 1.4 16 2 8Z"
                      fill="#FFC603"
                      opacity={0.35}
                    />
                  </svg>
                  {o.icono ? <span className="inline-grid shrink-0">{o.icono}</span> : null}
                  <Select.ItemText className="min-w-0 flex-1">{o.etiqueta}</Select.ItemText>
                  <Select.ItemIndicator className="shrink-0">
                    <TrazoChulito className="text-sostenibilidad size-5" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
