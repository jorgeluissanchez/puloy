import type { CSSProperties, ReactNode } from "react"
import { ContornoMano } from "@/shared/components/contorno-mano"
import { IconoCategoria, tintaCategoria, tramaCategoria } from "@/shared/components/icono-categoria"
import { SelloIniciales } from "@/shared/components/sello-iniciales"
import { formatearNoche } from "@/shared/lib/fechas"
import { generarPlaca, generarTrama } from "@/shared/lib/trazos-placa"
import type { AgrupacionAdmin, Representante } from "../model/agrupacion"
import { CarneRepresentante } from "./carne-representante"

const MAX_FIGURAS = 15
const COLORES = ["#FE0405", "#FFC603", "#01B1EE", "#01A934"]

function Figurita({ i }: { i: number }) {
  const color = COLORES[i % 4]
  return (
    <svg
      viewBox="0 0 16 24"
      aria-hidden
      className="h-7 w-[1.1rem]"
      style={{ rotate: `${((i * 37) % 11) - 5}deg` } as CSSProperties}
    >
      <circle cx="8" cy="5" r="3.6" fill={color} stroke="#0D2436" strokeWidth="1.4" />
      <path
        d="M3 22c-.4-5 .4-9.6 5-10.4 4.6.8 5.4 5.4 5 10.4Z"
        fill={color}
        stroke="#0D2436"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Dato({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="grid content-start gap-1.5">
      <dt className="text-base font-bold">{titulo}</dt>
      <dd className="flex flex-wrap items-center gap-2">{children}</dd>
    </div>
  )
}

/** Boleta de la agrupación: mismo número, color y trama que su placa del Programa. */
export function FichaAgrupacion({
  agrupacion: a,
  representante,
  onAgregarRepresentante,
}: {
  agrupacion: AgrupacionAdmin
  representante: Representante | null
  onAgregarRepresentante: () => void
}) {
  const tinta = tintaCategoria(a.categoria.nombre)
  const trama = tramaCategoria(a.categoria.nombre)
  const placa = generarPlaca(a.id)
  const jurados = a.jurados ?? []
  const figuras = Math.min(a.integrantes ?? 0, MAX_FIGURAS)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <section
        aria-label="Datos de la agrupación"
        className="relative isolate grid grid-cols-[minmax(0,1fr)] gap-5 p-6 sm:grid-cols-[auto_minmax(0,1fr)]"
      >
        <ContornoMano color="#0D2436" semilla={a.id} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 -z-10 size-full">
          <path
            d={generarTrama(a.id, trama.estilo, 88, 96)}
            fill="none"
            stroke={trama.color}
            strokeWidth={2.4}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            transform="translate(35 0)"
          />
        </svg>
        <div
          className="relative isolate grid size-36 place-items-center justify-self-center"
          style={{ color: tinta.texto, rotate: `${placa.inclinacion * 2}deg` } as CSSProperties}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
            className="absolute inset-0 -z-10 size-full"
          >
            <path
              d={placa.silueta}
              fill={tinta.fondo}
              stroke="#0D2436"
              strokeWidth={placa.grosor}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span className="sr-only">Orden de salida</span>
          <span className="font-titulo text-[4.5rem] leading-none tabular-nums">{a.orden}</span>
        </div>
        <dl className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
          <Dato titulo="Categoría">
            <span
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-base font-bold ring-2 ring-[#0D2436]"
              style={{ background: tinta.fondo, color: tinta.texto }}
            >
              <IconoCategoria nombre={a.categoria.nombre} className="size-5" />
              {a.categoria.nombre}
            </span>
          </Dato>
          <Dato titulo="Noche">
            <span className="inline-flex -rotate-2 items-center gap-2 rounded-lg border-[2.5px] border-dashed border-[#E10600] px-3 py-1.5 text-base font-bold text-[#E10600] first-letter:uppercase">
              <svg viewBox="0 0 24 24" aria-hidden className="size-5">
                <path
                  d="M15.5 3.2c-4.6.6-7.9 4.8-7.3 9.4.5 4 3.8 7 7.8 7.2-1.4 1-3.2 1.6-5 1.5-5-.2-8.6-4.6-8.2-9.5.4-4.6 4.5-8.2 9.1-7.9 1.3.1 2.5.5 3.6-.7z"
                  fill="#FFC603"
                  stroke="#0D2436"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
              {formatearNoche(a.noche)}
            </span>
          </Dato>
          <Dato titulo="Integrantes">
            {a.integrantes === null ? (
              <span className="text-base">Sin dato</span>
            ) : (
              <>
                <span className="font-titulo text-h3 tabular-nums">{a.integrantes}</span>
                <span aria-hidden className="flex flex-wrap items-end">
                  {Array.from({ length: figuras }, (_, i) => (
                    // oxlint-disable-next-line react/no-array-index-key -- figuras idénticas en posición fija
                    <Figurita key={i} i={i} />
                  ))}
                  {a.integrantes > MAX_FIGURAS ? (
                    <span className="ml-1 text-base font-bold">+{a.integrantes - MAX_FIGURAS}</span>
                  ) : null}
                </span>
              </>
            )}
          </Dato>
          <Dato titulo="Calificaciones">
            <span className="font-titulo text-h3 tabular-nums">{a.calificaciones}</span>
            {jurados.length > 0 ? (
              <span className="flex -space-x-2">
                {jurados.map((n) => (
                  <span key={n} title={n} className="inline-grid">
                    <SelloIniciales nombre={n} className="size-10" />
                  </span>
                ))}
              </span>
            ) : (
              <span className="text-base">Aún nadie la califica</span>
            )}
          </Dato>
        </dl>
      </section>
      <CarneRepresentante representante={representante} onAgregar={onAgregarRepresentante} />
    </div>
  )
}
