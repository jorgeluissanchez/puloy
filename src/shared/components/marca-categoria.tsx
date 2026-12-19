import { cn } from "@/shared/lib/utils"

const PUNTOS = ["bg-tradicion", "bg-alegria", "bg-rio", "bg-sostenibilidad", "bg-institucional"]

/** Única forma de mostrar una categoría en listas: punto de color + texto (sin píldora con borde). */
export function MarcaCategoria({ nombre, indice, className }: { nombre: string; indice: number; className?: string }) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5 text-sm", className)}>
      <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", PUNTOS[indice % PUNTOS.length])} />
      <span className="truncate">{nombre}</span>
    </span>
  )
}
