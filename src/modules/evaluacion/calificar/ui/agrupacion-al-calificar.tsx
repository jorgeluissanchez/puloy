import { CapaAfiche } from "@/shared/components/capa-afiche"
import { IconoCategoria, tintaCategoria } from "@/shared/components/icono-categoria"
import { cn } from "@/shared/lib/utils"

/** Columna de escritorio: el número de salida en placa del color de su categoría y un personaje que reacciona a la nota. */
export function AgrupacionAlCalificar({
  agrupacion,
  nota,
}: {
  agrupacion: { orden: number; nombre: string; categoria: string }
  nota: number | null
}) {
  const tinta = tintaCategoria(agrupacion.categoria)
  return (
    <aside aria-hidden className="hidden content-start justify-items-center gap-4 lg:grid">
      <span
        className="font-titulo grid size-40 -rotate-3 place-items-center rounded-[2.2rem_1.6rem_2rem_1.4rem] border-[3px] border-[#0D2436] text-[5.5rem] leading-none tabular-nums shadow-[5px_6px_0_#0D2436] xl:size-48 xl:text-[6.5rem]"
        style={{ background: tinta.fondo, color: tinta.texto }}
      >
        {agrupacion.orden}
      </span>
      <span className="font-titulo text-institucional text-center text-2xl leading-tight text-balance">
        {agrupacion.nombre}
      </span>
      <span className="text-institucional inline-flex items-center gap-2 text-base font-semibold">
        <IconoCategoria nombre={agrupacion.categoria} className="size-6" />
        {agrupacion.categoria}
      </span>
      <CapaAfiche
        key={nota ?? "sin-nota"}
        id={nota !== null && nota >= 7 ? "perro" : "torito"}
        className={cn("w-44 xl:w-52", nota !== null && "animate-brotar")}
      />
    </aside>
  )
}
