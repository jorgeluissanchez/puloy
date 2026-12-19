import { ChipPlaca } from "@/shared/components/chip-placa"
import { SelloIniciales } from "@/shared/components/sello-iniciales"
import type { EstadoFiltro, Filtro } from "../model/calificacion-admin"

const ESTADOS: { valor: EstadoFiltro; texto: string }[] = [
  { valor: "todas", texto: "Todas" },
  { valor: "vigentes", texto: "Vigentes" },
  { valor: "anuladas", texto: "Solo anuladas" },
]

const FILA = "sin-barra -mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 py-1 "

/** Filtros de calificaciones como placas: jurado (con su sello) y estado. */
export function FiltrosChips({
  filtro,
  jurados,
  onCambiar,
}: {
  filtro: Filtro
  jurados: ReadonlyArray<{ valor: string; etiqueta: string }>
  onCambiar: (filtro: Filtro) => void
}) {
  return (
    <div className="grid min-w-0 gap-2">
      <fieldset className={FILA}>
        <legend className="sr-only">Jurado</legend>
        <ChipPlaca activo={filtro.juradoId === ""} onClick={() => onCambiar({ ...filtro, juradoId: "" })}>
          Todos los jurados
        </ChipPlaca>
        {jurados.map((j) => (
          <ChipPlaca
            key={j.valor}
            activo={filtro.juradoId === j.valor}
            onClick={() => onCambiar({ ...filtro, juradoId: j.valor })}
            icono={<SelloIniciales nombre={j.etiqueta} className="size-7" />}
            className="pl-2"
          >
            {j.etiqueta}
          </ChipPlaca>
        ))}
      </fieldset>
      <fieldset className={FILA}>
        <legend className="sr-only">Estado</legend>
        {ESTADOS.map((e) => (
          <ChipPlaca
            key={e.valor}
            activo={filtro.estado === e.valor}
            onClick={() => onCambiar({ ...filtro, estado: e.valor })}
            color={e.valor === "anuladas" ? "#D10000" : "#102335"}
          >
            {e.texto}
          </ChipPlaca>
        ))}
      </fieldset>
    </div>
  )
}
