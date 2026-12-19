import type { CSSProperties } from "react"
import { FichasProgreso } from "@/shared/components/fichas-progreso"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { IconoCategoria, tintaCategoria, tramaCategoria } from "@/shared/components/icono-categoria"
import { TrazoSubrayado } from "@/shared/components/trazos"
import { AFICHE, ROJO_CON_TEXTO } from "@/shared/marca/afiche"
import { generarTrama, prng } from "@/shared/lib/trazos-placa"
import { cn } from "@/shared/lib/utils"
import { formatearPuntaje, NOTA_EMPATE, repartir, type Puesto, type RankingCategoria } from "../model/ranking"

interface Props {
  categoria: RankingCategoria
  /** Solo el admin ve cuántos jurados calificaron (los jurados reciben null). */
  conJurados: boolean
  totalJurados?: number
  /** Número de salida por agrupación; sin él no se pinta la placa. */
  ordenes?: ReadonlyMap<string, number>
}

const MAX_POR_CALIFICAR = 6

const ESCALON: Record<1 | 2 | 3, { color: string; alto: string; columna: string; forma: string }> = {
  1: {
    color: ROJO_CON_TEXTO,
    alto: "h-20 sm:h-28",
    columna: "col-start-2",
    forma: "M3 6 Q30 1.5 52 3.5 T97 4 Q99.5 50 97.5 100 L2.5 100 Q.5 52 3 6Z",
  },
  2: {
    color: AFICHE.azul,
    alto: "h-14 sm:h-20",
    columna: "col-start-1",
    forma: "M2.5 7 Q34 3 60 5 T98 6.5 Q97 55 98.5 100 L1.5 100 Q3.5 48 2.5 7Z",
  },
  3: {
    color: AFICHE.verde,
    alto: "h-10 sm:h-14",
    columna: "col-start-3",
    forma: "M3.5 8 Q28 4 55 6.5 T97 5 Q98.5 52 97 100 L2 100 Q4 50 3.5 8Z",
  },
}

const fx = (x: number) => x.toFixed(1)

/** Silueta de rotulador casi recta: en tarjetas altas la placa ondulada se deforma demasiado. */
function contornoSuave(semilla: string) {
  const r = prng(semilla)
  const v = () => (r() - 0.5) * 1.6
  return `M${fx(2 + v())} ${fx(2.5 + v())} Q50 ${fx(1 + v())} ${fx(98 + v())} ${fx(2 + v())} Q${fx(99 + v())} 50 ${fx(97.5 + v())} ${fx(98 + v())} Q50 ${fx(99 + v())} ${fx(2.5 + v())} ${fx(97.5 + v())} Q${fx(1 + v())} 50 ${fx(2 + v())} ${fx(2.5 + v())}Z`
}

const numeroTinta: CSSProperties = { WebkitTextStroke: `5px ${AFICHE.noche}`, paintOrder: "stroke fill" }

/** Tarjeta de una categoría: podio de tres escalones dibujados, el resto en lista y las pendientes en fichas. */
export function PodioCategoria({ categoria, conJurados, totalJurados, ordenes }: Props) {
  const { calificadas, porCalificar } = repartir(categoria)
  const tinta = tintaCategoria(categoria.nombre)
  const trama = tramaCategoria(categoria.nombre)
  const contorno = contornoSuave(categoria.id)
  const escalones = ([1, 2, 3] as const)
    .map((n) => ({ n, grupos: calificadas.filter((p) => p.puesto === n) }))
    .filter((e) => e.grupos.length > 0)
  const resto = calificadas.filter((p) => (p.puesto ?? 0) > 3)
  const hayEmpateArriba = escalones.some((e) => e.grupos.length > 1)
  return (
    <article
      aria-label={`Ranking de ${categoria.nombre}`}
      className="relative isolate mb-8 grid gap-5 p-5 break-inside-avoid sm:p-7"
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 size-full"
      >
        <path
          d={contorno}
          fill="#FFFFFF"
          stroke={AFICHE.noche}
          strokeWidth={2.6}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <svg viewBox="30 4 40 22" aria-hidden className="pointer-events-none absolute top-4 right-5 h-10 w-20 rotate-6">
        <path
          d={generarTrama(categoria.id, trama.estilo)}
          fill="none"
          stroke={tinta.fondo}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <header className="grid w-fit gap-0.5 pr-20">
        <h3 className="text-institucional flex items-center gap-2.5 font-sans text-2xl font-bold">
          <span className="inline-grid" style={{ color: tinta.fondo }}>
            <IconoCategoria nombre={categoria.nombre} className="size-8" />
          </span>
          {categoria.nombre}
        </h3>
        <span style={{ color: tinta.fondo }} className="pl-10">
          <TrazoSubrayado variante="bajo" className="h-3" />
        </span>
      </header>

      {categoria.puestos.length === 0 ? (
        <p className="text-muted-foreground">Sin agrupaciones en competencia.</p>
      ) : calificadas.length === 0 ? (
        <PodioVacio faltan={porCalificar.length} />
      ) : (
        <>
          <ol aria-label="Podio" className="grid grid-cols-3 items-end gap-x-2 pt-2 sm:gap-x-3">
            {escalones.map((e) => (
              <Escalon
                key={e.n}
                puesto={e.n}
                grupos={e.grupos}
                conJurados={conJurados}
                totalJurados={totalJurados}
                ordenes={ordenes}
              />
            ))}
          </ol>
          {hayEmpateArriba ? <p className="text-institucional/75 text-sm">{NOTA_EMPATE}</p> : null}
          {resto.length > 0 ? (
            <ol aria-label="Resto de la clasificación" className="grid">
              {resto.map((p, i) => (
                <li key={p.grupoId} className="relative flex min-h-12 items-center gap-3 py-2 text-base">
                  {i > 0 ? (
                    <TrazoSubrayado
                      variante={i % 2 ? "alto" : "bajo"}
                      className="text-institucional/25 absolute -top-1.5 left-0 h-2.5"
                    />
                  ) : null}
                  <span className="text-institucional w-9 shrink-0 font-bold tabular-nums">{p.puesto}.º</span>
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold text-balance">{p.nombre}</span>
                    {p.empate ? <SelloEmpate /> : null}
                    {conJurados && totalJurados !== undefined ? (
                      <FichasProgreso
                        hechas={p.jurados ?? 0}
                        total={totalJurados}
                        unidad="jurados calificaron"
                        tamano="sm"
                      />
                    ) : null}
                  </span>
                  <span className="text-institucional font-bold tabular-nums">{formatearPuntaje(p.puntaje)}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </>
      )}

      {porCalificar.length > 0 ? (
        <div className="grid gap-2">
          <p className="text-institucional text-sm font-semibold">Por calificar</p>
          <ul className="flex flex-wrap gap-2">
            {porCalificar.slice(0, MAX_POR_CALIFICAR).map((p) => (
              <li
                key={p.grupoId}
                className="text-institucional rounded-full border-2 bg-white px-3 py-1 text-sm font-medium"
                style={{ borderColor: tinta.fondo }}
              >
                {p.nombre}
              </li>
            ))}
            {porCalificar.length > MAX_POR_CALIFICAR ? (
              <li
                className="text-institucional rounded-full border-2 border-dashed px-3 py-1 text-sm font-semibold"
                style={{ borderColor: tinta.fondo }}
                title={porCalificar
                  .slice(MAX_POR_CALIFICAR)
                  .map((p) => p.nombre)
                  .join(", ")}
              >
                +{porCalificar.length - MAX_POR_CALIFICAR}
                <span className="sr-only"> agrupaciones más</span>
              </li>
            ) : null}
          </ul>
        </div>
      ) : null}
    </article>
  )
}

function Escalon({
  puesto,
  grupos,
  conJurados,
  totalJurados,
  ordenes,
}: { puesto: 1 | 2 | 3; grupos: Puesto[] } & Omit<Props, "categoria">) {
  const e = ESCALON[puesto]
  const empate = grupos.length > 1
  return (
    <li className={cn("row-start-1 grid min-w-0 content-end gap-2", e.columna)}>
      <span className="sr-only">{empate ? `${puesto}.º puesto, empate:` : `${puesto}.º puesto:`}</span>
      <div className="relative grid justify-items-center gap-2 text-center">
        {puesto === 1 ? (
          <span className="text-tradicion grid justify-items-center text-xs font-black tracking-wide">
            <Corona />
            {empate ? "Ganadoras" : "Ganadora"}
          </span>
        ) : null}
        {empate ? <SelloEmpate className="absolute -top-1 -right-1 z-10" /> : null}
        {grupos.map((g) => (
          <div key={g.grupoId} className="grid min-w-0 justify-items-center gap-1">
            {ordenes?.get(g.grupoId) !== undefined ? (
              <span className="text-institucional rounded-md border-[1.5px] border-current px-1.5 text-xs font-bold tabular-nums">
                <span className="sr-only">Orden de salida </span>
                {ordenes.get(g.grupoId)}
              </span>
            ) : null}
            <span className="text-institucional line-clamp-2 max-w-full text-[0.9375rem] leading-tight font-semibold text-balance break-words sm:text-[1.0625rem]">
              {g.nombre}
            </span>
          </div>
        ))}
        <span className="font-titulo text-institucional text-2xl leading-none tabular-nums sm:text-3xl">
          {formatearPuntaje(grupos[0]?.puntaje ?? null)}
        </span>
        {conJurados && grupos[0] && totalJurados !== undefined ? (
          <FichasProgreso
            hechas={grupos[0].jurados ?? 0}
            total={totalJurados}
            unidad="jurados calificaron"
            tamano="sm"
            className="justify-center"
          />
        ) : null}
      </div>
      <div aria-hidden className={cn("escalon-crece relative grid place-items-center", e.alto)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <path
            d={e.forma}
            fill={e.color}
            stroke={AFICHE.noche}
            strokeWidth={2.6}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span className="font-titulo relative text-3xl text-white sm:text-4xl" style={numeroTinta}>
          {puesto}
        </span>
        {puesto === 1 ? (
          <CapaAfiche id="mariposa-05" className="absolute -top-5 -right-2 w-9 rotate-12 sm:w-11" />
        ) : null}
      </div>
    </li>
  )
}

function Corona() {
  return (
    <svg viewBox="0 0 40 24" aria-hidden className="mb-0.5 h-6 w-10">
      <path
        d="M4 20.5 5.5 6l8 7.5L20 3l6.7 10.4L34.8 6l1.3 14.3c-10.6 1.3-21.4 1.4-32.1.2Z"
        fill={AFICHE.amarillo}
        stroke={AFICHE.noche}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle cx="20" cy="15" r="2" fill={ROJO_CON_TEXTO} />
    </svg>
  )
}

function SelloEmpate({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "text-institucional w-fit -rotate-6 rounded-md border-2 border-current bg-white px-1.5 text-xs font-black tracking-wide",
        className,
      )}
    >
      Empate
    </span>
  )
}

function PodioVacio({ faltan }: { faltan: number }) {
  return (
    <div className="grid justify-items-center gap-2 py-2 text-center">
      <svg viewBox="0 0 180 70" aria-hidden className="text-institucional/45 h-16 w-44">
        <path
          d="M8 66 7 40l50-1.5 1 27.5M62 66 61 18l58 1-1 47M122 66l1-34 50 1 .5 33M3 67c56-1.5 116-1.2 174 .2"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeDasharray="7 5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <p className="text-institucional text-lg font-semibold">Aún sin calificaciones</p>
      <p className="text-institucional/75 text-sm">
        {faltan === 1 ? "Falta 1 agrupación" : `Faltan ${faltan} agrupaciones`}
      </p>
    </div>
  )
}
