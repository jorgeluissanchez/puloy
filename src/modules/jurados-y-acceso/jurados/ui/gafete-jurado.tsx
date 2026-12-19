import { BotonMenuPuntos } from "@/shared/components/boton-menu-puntos"
import { FichasProgreso } from "@/shared/components/fichas-progreso"
import { ItemTinta, MenuTinta } from "@/shared/components/menu-tinta"
import { SelloIniciales, tintaDe } from "@/shared/components/sello-iniciales"
import type { Collar } from "../model/collar-jurado"
import type { Jurado } from "../model/jurado"
import { CredencialTinta } from "./credencial-tinta"

/** Credencial del jurado en la noche: el mismo gafete colgado de la lista global, con su avance en fichas. */
export function GafeteJurado({ jurado, collar, onQuitar }: { jurado: Jurado; collar: Collar; onQuitar: () => void }) {
  const tinta = tintaDe(jurado.nombre)
  return (
    <CredencialTinta semilla={jurado.id} color={tinta.fondo} etiqueta={jurado.nombre} className="h-full">
      <div className="absolute top-11 right-5">
        <MenuTinta disparador={<BotonMenuPuntos aria-label={`Acciones de ${jurado.nombre}`} />}>
          <ItemTinta icono="quitar" destructivo onClick={onQuitar}>
            Quitar del evento
          </ItemTinta>
        </MenuTinta>
      </div>
      <div className="flex items-center gap-4 pr-8">
        <SelloIniciales nombre={jurado.nombre} className="size-16 shrink-0 -rotate-6" />
        <div className="grid min-w-0 gap-1.5">
          <h3 className="font-titulo text-institucional text-xl leading-tight break-words">{jurado.nombre}</h3>
          <span className="text-institucional w-fit rounded-md border-2 border-[#0D2436] px-2 font-mono text-sm font-semibold">
            {jurado.usuario}
          </span>
        </div>
      </div>
      <FichasProgreso
        hechas={collar.enviadas}
        total={collar.total}
        unidad={`agrupaciones calificadas por ${jurado.nombre}`}
        relleno={tinta.fondo}
      />
    </CredencialTinta>
  )
}
