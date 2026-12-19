import { UserMinus } from "lucide-react"
import { SelloIniciales, tintaDe } from "@/shared/components/sello-iniciales"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu"
import { BotonMenuPuntos } from "@/shared/components/boton-menu-puntos"
import type { Collar } from "../model/collar-jurado"
import type { Jurado } from "../model/jurado"
import { CollarCuentas } from "./collar-cuentas"

/** Credencial del jurado en la noche: cinta de color, sello de iniciales, nombre con la letra del lema y su collar. */
export function GafeteJurado({ jurado, collar, onQuitar }: { jurado: Jurado; collar: Collar; onQuitar: () => void }) {
  const tinta = tintaDe(jurado.nombre)
  return (
    <article
      aria-label={jurado.nombre}
      className="bg-card relative grid h-full content-start gap-4 overflow-hidden rounded-2xl border-2 border-[#102335]/10 px-4 pt-8 pb-4 shadow-[0_2px_0_#10233514]"
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-2.5" style={{ backgroundColor: tinta.fondo }} />
      <span
        aria-hidden
        className="bg-background absolute top-4 left-1/2 h-2.5 w-14 -translate-x-1/2 rounded-full border border-[#102335]/20"
      />
      <div className="flex items-start gap-3">
        <SelloIniciales nombre={jurado.nombre} className="size-16 -rotate-6" />
        <div className="grid min-w-0 flex-1 gap-1.5 pt-1">
          <h3 className="font-titulo text-institucional break-words">{jurado.nombre}</h3>
          <span className="bg-muted text-institucional w-fit rounded-md px-2 py-0.5 font-mono text-xs">
            {jurado.usuario}
          </span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<BotonMenuPuntos className="-mt-2 -mr-2" aria-label={`Acciones de ${jurado.nombre}`} />}
          />
          <DropdownMenuContent align="end" className="min-w-52">
            <DropdownMenuItem variant="destructive" className="min-h-12" onClick={onQuitar}>
              <UserMinus aria-hidden />
              Quitar del evento
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <CollarCuentas collar={collar} nombre={jurado.nombre} />
    </article>
  )
}
