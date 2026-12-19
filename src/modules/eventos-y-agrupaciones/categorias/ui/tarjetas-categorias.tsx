import type { CSSProperties } from "react"
import { BotonMenuPuntos } from "@/shared/components/boton-menu-puntos"
import { IconoCategoria, tintaCategoria, tramaCategoria } from "@/shared/components/icono-categoria"
import { generarPlaca, generarTrama } from "@/shared/lib/trazos-placa"
import { plural } from "@/shared/lib/plural"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu"
import { puedeBorrarCategoria, type Categoria } from "../model/categoria"

interface Props {
  categorias: readonly Categoria[]
  onEditar: (categoria: Categoria) => void
  onBorrar: (categoria: Categoria) => void
  onMover: (categoria: Categoria, sentido: -1 | 1) => void
  onAgregar: () => void
}

const MAX_MINIS = 6

function Tarjeta({
  c,
  primera,
  ultima,
  onEditar,
  onBorrar,
  onMover,
}: Omit<Props, "categorias" | "onAgregar"> & { c: Categoria; primera: boolean; ultima: boolean }) {
  const tinta = tintaCategoria(c.nombre)
  const trama = tramaCategoria(c.nombre)
  const placa = generarPlaca(`categoria-${c.id}`)
  const borrable = puedeBorrarCategoria(c)
  return (
    <li
      aria-label={c.nombre}
      className="group/cat relative isolate grid min-h-52 content-start gap-2 md:rotate-(--giro)"
      style={
        {
          color: tinta.texto,
          "--giro": `${placa.inclinacion / 2}deg`,
          padding: `calc(${placa.seguro.arriba * 2}px + 14px) calc(${placa.seguro.derecha}% + 14px) calc(${placa.seguro.abajo * 2}px + 14px) calc(${placa.seguro.izquierda}% + 14px)`,
        } as CSSProperties
      }
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 -z-10 size-full">
        <path d={placa.silueta} fill={tinta.fondo} />
        <path
          d={generarTrama(c.id, trama.estilo, 4, 14)}
          fill="none"
          stroke={trama.color}
          strokeWidth={2.4}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={placa.silueta}
          fill="none"
          stroke="#0D2436"
          strokeWidth={placa.grosor}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="flex items-start justify-between gap-2">
        <span className="inline-grid size-14 place-items-center rounded-full bg-white text-[#0D2436] ring-[2.5px] ring-[#0D2436] transition-transform duration-300 group-hover/cat:-rotate-12 group-hover/cat:scale-110 motion-reduce:transition-none">
          <IconoCategoria nombre={c.nombre} className="size-9" />
        </span>
        <span className="flex items-center gap-1">
          <span
            aria-label={`Orden ${c.orden}`}
            className="inline-grid size-8 rotate-6 place-items-center rounded-full border-2 border-dashed border-current font-sans text-sm font-black tabular-nums"
          >
            {c.orden}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger render={<BotonMenuPuntos aria-label={`Acciones de ${c.nombre}`} />} />
            <DropdownMenuContent align="end" className="min-w-52">
              <DropdownMenuItem className="min-h-12" onClick={() => onEditar(c)}>
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem className="min-h-12" disabled={primera} onClick={() => onMover(c, -1)}>
                Subir en el orden
              </DropdownMenuItem>
              <DropdownMenuItem className="min-h-12" disabled={ultima} onClick={() => onMover(c, 1)}>
                Bajar en el orden
              </DropdownMenuItem>
              <DropdownMenuItem
                className="min-h-12"
                variant="destructive"
                disabled={!borrable}
                onClick={() => onBorrar(c)}
              >
                <span className="grid">
                  Borrar
                  {borrable ? null : <span className="text-xs">Tiene agrupaciones: no se puede borrar</span>}
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </span>
      </div>
      <h3>{c.nombre}</h3>
      {c.descripcion ? <p className="text-base">{c.descripcion}</p> : null}
      <div className="mt-auto flex items-center gap-3 pt-2">
        <span aria-hidden className="flex">
          {Array.from({ length: Math.min(c.agrupaciones, MAX_MINIS) }, (_, i) => (
            <svg
              key={i}
              viewBox="0 0 20 26"
              className="-ml-1.5 h-7 w-5 first:ml-0"
              style={{ rotate: `${(i % 3) * 6 - 6}deg` } as CSSProperties}
            >
              <path
                d="M2.5 3c5-1.5 11-1.2 15 .2.8 6.5.6 13-.4 19.6-5 1.2-10 1.1-14.6-.2C1.6 16 1.7 9.5 2.5 3Z"
                fill="#FFFFFF"
                stroke="#0D2436"
                strokeWidth="1.8"
              />
            </svg>
          ))}
        </span>
        <span className="text-base font-bold">
          {c.agrupaciones === 0 ? "Sin agrupaciones" : plural(c.agrupaciones, "agrupación", "agrupaciones")}
        </span>
      </div>
    </li>
  )
}

/** Categorías como placas del afiche: color e ícono propios, acciones en «…» y la tarjeta para agregar al final. */
export function TarjetasCategorias({ categorias, onAgregar, ...acciones }: Props) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {categorias.map((c, i) => (
        <Tarjeta key={c.id} c={c} primera={i === 0} ultima={i === categorias.length - 1} {...acciones} />
      ))}
      <li className="grid min-h-52">
        <button
          type="button"
          onClick={onAgregar}
          className="group/nueva relative isolate grid place-items-center gap-2 rounded-[1.8rem_1.3rem_2rem_1.5rem] border-[3px] border-dashed border-[#0D2436] p-6 text-[#0D2436] hover:bg-[#FFC603]/25"
        >
          <svg
            viewBox="0 0 48 48"
            aria-hidden
            className="size-14 transition-transform group-hover/nueva:rotate-90 motion-reduce:transition-none"
          >
            <path
              d="M24.5 7c-.6 11.4-.4 22.7.4 34M7.5 24.6c11.2-.8 22.4-.7 33.4.3"
              fill="none"
              stroke="#E10600"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-lg font-bold">Agregar categoría</span>
        </button>
      </li>
    </ul>
  )
}
