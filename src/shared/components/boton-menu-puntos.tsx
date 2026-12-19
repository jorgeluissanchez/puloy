import type { ComponentProps } from "react"
import { cn } from "@/shared/lib/utils"

/**
 * «…» de tinta: tres puntos dibujados en el color del texto, área táctil de 48 px y un círculo pequeño en hover.
 * Se usa como `render` del disparador de un menú.
 */
export function BotonMenuPuntos({ className, children: _children, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "group/puntos relative grid size-12 shrink-0 place-items-center rounded-full text-current",
        className,
      )}
    >
      <svg viewBox="0 0 32 32" aria-hidden className="size-8">
        <path
          d="M16.4 3.8c6.8-.3 12 5 11.8 11.9-.2 6.6-5.6 12.2-12.4 12.4C9 28.3 3.7 22.8 3.9 16 4.1 9.4 9.2 4.1 16.4 3.8Z"
          className="fill-current opacity-0 transition-opacity group-hover/puntos:opacity-20 group-aria-expanded/puntos:opacity-25"
        />
        <path d="M8.2 15.6c.9-.9 2.4-.7 2.7.5.3 1.3-.9 2.3-2.1 1.9-1-.4-1.3-1.6-.6-2.4Z" className="fill-current" />
        <path d="M15.4 15.2c1-.7 2.5-.4 2.6.9.2 1.2-1 2.1-2.2 1.7-.9-.3-1.2-1.8-.4-2.6Z" className="fill-current" />
        <path d="M22.6 15.8c.8-1 2.4-.8 2.7.4.4 1.2-.7 2.4-2 2-1-.3-1.3-1.5-.7-2.4Z" className="fill-current" />
      </svg>
    </button>
  )
}
