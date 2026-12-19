import type { ReactNode } from "react"
import { cn } from "@/shared/lib/utils"

/** Título de sección dentro de una pantalla. */
export function Rotulo({ children, id, className }: { children: ReactNode; id?: string; className?: string }) {
  return (
    <h2 id={id} className={cn("", className)}>
      {children}
    </h2>
  )
}
