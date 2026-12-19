"use client"

import { Tooltip } from "@base-ui/react/tooltip"
import type { ReactElement, ReactNode } from "react"

/**
 * Detalle de una visualización. Con mouse sigue al cursor (abajo a la derecha, flip y shift de Floating UI);
 * con teclado se ancla fuera del disparador; en táctil no se abre.
 */
export function TooltipTinta({ contenido, children }: { contenido: ReactNode; children: ReactElement }) {
  return (
    <Tooltip.Root trackCursorAxis="both">
      <Tooltip.Trigger delay={120} closeDelay={0} render={children} />
      <Tooltip.Portal>
        <Tooltip.Positioner
          side="bottom"
          align="start"
          sideOffset={14}
          alignOffset={14}
          collisionPadding={12}
          className="pointer-events-none z-[100]"
        >
          <Tooltip.Popup className="pointer-events-none max-w-72 rounded-xl bg-[#0D2436] px-3.5 py-2.5 text-sm leading-snug text-white shadow-[4px_4px_0_#FFC603] ring-2 ring-[#01B1EE] transition-opacity duration-[120ms] data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none">
            {contenido}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
