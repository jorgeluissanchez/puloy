"use client"

import { Menu } from "@base-ui/react/menu"
import { useId, type ReactElement, type ReactNode } from "react"
import { TrazoSubrayado } from "@/shared/components/trazos"
import { cn } from "@/shared/lib/utils"

// Íconos de rotulador (24 × 24, sin relleno): heredan currentColor.
const ICONOS = {
  editar: "M4.5 19.6 5.3 15 15.8 4.4c1-1 2.6-1 3.6.1.9 1 .9 2.5-.1 3.4L8.8 18.5l-4.3 1.1ZM13.6 6.6l3.7 3.7",
  subir: "M12.2 19.6c-.3-5-.2-9.8.1-14.6M6.4 10.4c2-2 3.8-3.9 5.8-5.7 2 1.8 3.8 3.6 5.5 5.6",
  bajar: "M11.8 4.4c.3 5 .2 9.8-.1 14.6M17.6 13.6c-2 2-3.8 3.9-5.8 5.7-2-1.8-3.8-3.6-5.5-5.6",
  borrar:
    "M4.2 6.6c5.2-.4 10.4-.5 15.6.1M9.4 6.3c-.1-1.4.5-2.3 2.6-2.3s2.7.9 2.6 2.3M6.3 7c.4 4.2.7 8.4 1.2 12.6 3 .4 6 .3 9-.1.6-4.1.9-8.3 1.2-12.4M10.2 10.4l.3 6M13.9 10.3l-.3 6.1",
  anular:
    "M12.1 3.8c4.6-.1 8.2 3.6 8.1 8.2-.1 4.4-3.8 8.1-8.3 8.1-4.6 0-8.1-3.7-8-8.3.1-4.4 3.6-7.9 8.2-8ZM6.4 6.6c3.8 3.6 7.4 7.3 11.1 11",
  quitar:
    "M9.4 11.6c2.3 0 3.9-1.8 3.9-3.9S11.6 3.9 9.4 4C7.3 4 5.6 5.7 5.6 7.8c0 2 1.7 3.8 3.8 3.8ZM3.4 20c.2-3.6 2.8-6 6-6 1.7 0 3.1.5 4.1 1.5M15.6 16.4c2-.1 3.9-.1 5.6.1",
  ver: "M2.8 12.2c2.4-4 5.6-6.1 9.3-6.1s6.8 2.1 9.1 6c-2.3 3.8-5.5 5.9-9.2 5.9s-6.9-2-9.2-5.8ZM12.1 14.9c1.6 0 2.8-1.2 2.8-2.8s-1.3-2.8-2.9-2.7c-1.5 0-2.7 1.3-2.7 2.8 0 1.5 1.3 2.7 2.8 2.7Z",
  llave:
    "M8 15.9c2.3 0 4.1-1.8 4.1-4.1S10.3 7.7 8 7.8c-2.2 0-4 1.8-4 4.1 0 2.2 1.8 4 4 4ZM12 11.7c2.8-.1 5.6-.1 8.4.1M17.4 11.8l.1 3M20.2 11.9v2.2",
  asignar:
    "M9.4 11.6c2.3 0 3.9-1.8 3.9-3.9S11.6 3.9 9.4 4C7.3 4 5.6 5.7 5.6 7.8c0 2 1.7 3.8 3.8 3.8ZM3.4 20c.2-3.6 2.8-6 6-6 1.7 0 3.1.5 4.1 1.5M18.2 13.4c.1 2.4 0 4.8-.1 7.1M14.7 17c2.4-.1 4.7-.1 7 0",
  candado:
    "M6.2 11c3.9-.3 7.8-.3 11.7.1.3 3 .3 6-.1 9-3.8.4-7.6.4-11.4 0-.4-3-.4-6 0-9ZM8.6 10.8c-.4-3.4.9-5.9 3.4-6s3.8 2.6 3.4 6M12 14.6v2.6",
} as const
export type IconoMenu = keyof typeof ICONOS

function Icono({ nombre, className }: { nombre: IconoMenu; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-6 shrink-0", className)}>
      <path
        d={ICONOS[nombre]}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Menú de acciones del «…»: placa de tinta con sombra de bloque, flecha hacia el botón e ítems con ícono dibujado.
 * Navegación por teclado (role=menu, flechas, Esc) y posición con flip/shift las da Base UI.
 */
export function MenuTinta({
  disparador,
  children,
  className,
}: {
  disparador: ReactElement
  children: ReactNode
  className?: string
}) {
  return (
    <Menu.Root>
      <Menu.Trigger render={disparador} />
      <Menu.Portal>
        <Menu.Positioner
          className="z-[60] outline-none"
          align="end"
          side="bottom"
          sideOffset={10}
          collisionPadding={12}
        >
          <Menu.Popup
            className={cn(
              "menu-tinta text-institucional relative min-w-56 origin-(--transform-origin) px-2 py-2 outline-none",
              className,
            )}
          >
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible"
            >
              <path
                d="M3 3.4 Q50 1.6 97.4 2.8 Q98.8 50 97.6 97.2 Q50 98.6 2.6 97.4 Q1.4 50 3 3.4Z"
                transform="translate(1.6 2.4)"
                fill="#0D2436"
              />
              <path
                d="M3 3.4 Q50 1.6 97.4 2.8 Q98.8 50 97.6 97.2 Q50 98.6 2.6 97.4 Q1.4 50 3 3.4Z"
                fill="#FFFFFF"
                stroke="#0D2436"
                strokeWidth={2.5}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <Menu.Arrow className="data-[side=bottom]:-top-[11px] data-[side=top]:-bottom-[11px] data-[side=top]:rotate-180">
              <svg viewBox="0 0 22 12" aria-hidden className="block h-3 w-[22px]">
                <path
                  d="M1 12.5 10.6 1.6 21 12.5"
                  fill="#FFFFFF"
                  stroke="#0D2436"
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                />
              </svg>
            </Menu.Arrow>
            <div className="relative grid">{children}</div>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

/**
 * Ítem del menú. Destructivo en rojo vivo; deshabilitado con candado y el motivo en una segunda línea legible.
 */
export function ItemTinta({
  icono,
  children,
  onClick,
  destructivo = false,
  deshabilitado = false,
  motivo,
}: {
  icono: IconoMenu
  children: ReactNode
  onClick?: () => void
  destructivo?: boolean
  deshabilitado?: boolean
  motivo?: string
}) {
  const idMotivo = useId()
  const idEtiqueta = useId()
  const conMotivo = deshabilitado && motivo
  return (
    <Menu.Item
      aria-describedby={conMotivo ? idMotivo : undefined}
      aria-labelledby={conMotivo ? idEtiqueta : undefined}
      disabled={deshabilitado}
      onClick={onClick}
      className={cn(
        "item-tinta relative isolate flex min-h-12 cursor-pointer items-center gap-3 px-3 py-2 text-base font-semibold outline-none select-none",
        destructivo ? "text-[#E10600]" : "text-institucional",
        deshabilitado && "text-institucional cursor-not-allowed",
      )}
    >
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        aria-hidden
        className="item-tinta-placa pointer-events-none absolute inset-x-0 inset-y-1 -z-10 size-auto h-[calc(100%-0.5rem)] w-full"
      >
        <path
          d="M2 8C30 3 66 4.5 97.5 6.5 99 17 98.6 26 97 34 66 37.5 34 36.8 3 34.5 1.2 25 1.4 16 2 8Z"
          fill="#FFC603"
          opacity={0.35}
        />
      </svg>
      <Icono nombre={deshabilitado ? "candado" : icono} />
      <span className="grid leading-tight">
        <span id={idEtiqueta}>{children}</span>
        {conMotivo ? (
          <span id={idMotivo} className="text-institucional/70 text-sm font-medium">
            {motivo}
          </span>
        ) : null}
      </span>
    </Menu.Item>
  )
}

/** Trazo a mano que separa las acciones destructivas del resto. */
export function SeparadorTinta() {
  return (
    <Menu.Separator className="text-institucional/35 px-2 py-1">
      <TrazoSubrayado variante="bajo" className="h-2.5" />
    </Menu.Separator>
  )
}
