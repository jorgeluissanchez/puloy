import { ContornoMano } from "@/shared/components/contorno-mano"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { IconoCategoria, tintaCategoria } from "@/shared/components/icono-categoria"
import { cn } from "@/shared/lib/utils"
import {
  formatearPuntaje,
  ganadoras,
  NOTA_EMPATE,
  repartir,
  type Puesto,
  type RankingCategoria,
} from "../model/ranking"
import { CollarJurados } from "./collar-jurados"

interface Props {
  categoria: RankingCategoria
  /** Solo el admin ve cuántos jurados calificaron (los jurados reciben null). */
  conJurados: boolean
  totalJurados?: number
}

function Empate() {
  return (
    <span className="border-aviso bg-aviso/25 text-institucional rounded-full border px-2 text-xs font-semibold">
      Empate
    </span>
  )
}

/** Podio de carnaval: la ganadora protagonista, 2.º y 3.º en escalones y el resto en lista compacta. */
export function PodioCategoria({ categoria, conJurados, totalJurados }: Props) {
  const { calificadas, porCalificar } = repartir(categoria)
  const primeras = ganadoras(categoria)
  const siguientes = calificadas.filter((p) => p.puesto !== 1)
  const escalones = siguientes.slice(0, 2)
  const resto = siguientes.slice(2)
  return (
    <article
      aria-label={`Ranking de ${categoria.nombre}`}
      className="relative isolate grid gap-4 p-4 md:mb-4 md:break-inside-avoid md:p-5"
    >
      <ContornoMano color={tintaCategoria(categoria.nombre).fondo} semilla={categoria.id} />
      <h3 className="text-institucional flex items-center gap-2">
        <span className="inline-grid" style={{ color: tintaCategoria(categoria.nombre).fondo }}>
          <IconoCategoria nombre={categoria.nombre} className="size-7" />
        </span>
        {categoria.nombre}
      </h3>
      {categoria.puestos.length === 0 ? (
        <p className="text-muted-foreground">Sin agrupaciones en competencia.</p>
      ) : calificadas.length === 0 ? (
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-xl bg-[#FFC603] p-4">
          <CapaAfiche id="perro" className="w-20 -scale-x-100" />
          <div className="grid gap-1">
            <p className="font-titulo text-institucional text-xl">Aún sin calificaciones</p>
            <p className="text-base">
              {porCalificar.length === 1 ? "Falta 1 agrupación" : `Faltan ${porCalificar.length} agrupaciones`}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="text-institucional grid gap-2 rounded-xl bg-[#FFC603] p-4 pt-5">
            <span className="w-fit -rotate-3 rounded-md border-2 border-[#D10000] px-2 py-0.5 text-xs font-black tracking-widest text-[#D10000] uppercase">
              {primeras.length > 1 ? "Empate en el primer puesto" : "Ganadora"}
            </span>
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
              <p className="font-titulo text-h2 md:text-h1 min-w-0 leading-tight break-words">
                {primeras.map((g) => g.nombre).join(" y ")}
              </p>
              <p className="font-titulo text-tradicion text-5xl leading-none tabular-nums md:text-6xl">
                {formatearPuntaje(primeras[0]?.puntaje ?? null)}
              </p>
            </div>
            {conJurados && primeras[0] ? (
              <CollarJurados calificaron={primeras[0].jurados ?? 0} total={totalJurados} />
            ) : null}
            {primeras.length > 1 ? <p className="text-sm">{NOTA_EMPATE}</p> : null}
          </div>
          {escalones.length > 0 ? (
            <ol aria-label="Siguientes puestos" className="grid grid-cols-2 items-end gap-3">
              {escalones.map((p, i) => (
                <Escalon
                  key={p.grupoId}
                  puesto={p}
                  alto={i === 0}
                  conJurados={conJurados}
                  totalJurados={totalJurados}
                />
              ))}
            </ol>
          ) : null}
          {resto.length > 0 ? (
            <ol aria-label="Resto de la clasificación" className="divide-y rounded-xl border">
              {resto.map((p) => (
                <li key={p.grupoId} className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
                  <span className="w-8 font-bold tabular-nums">{p.puesto}.º</span>
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    {p.nombre}
                    {p.empate ? <Empate /> : null}
                  </span>
                  {conJurados ? <CollarJurados calificaron={p.jurados ?? 0} total={totalJurados} /> : null}
                  <span className="font-semibold tabular-nums">{formatearPuntaje(p.puntaje)}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </>
      )}
      {porCalificar.length > 0 ? (
        <div className="grid gap-2">
          <p className="text-base font-semibold">Por calificar</p>
          <ul className="flex flex-wrap gap-2">
            {porCalificar.map((p) => (
              <li
                key={p.grupoId}
                className="text-institucional rounded-full border-2 border-dashed border-[#102335]/30 px-3 py-1 text-sm"
              >
                {p.nombre}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  )
}

function Escalon({
  puesto: p,
  alto,
  conJurados,
  totalJurados,
}: { puesto: Puesto; alto: boolean } & Omit<Props, "categoria">) {
  return (
    <li className="grid gap-1.5">
      <span className="flex flex-wrap items-center gap-1.5 text-sm leading-tight font-semibold">
        {p.nombre}
        {p.empate ? <Empate /> : null}
      </span>
      <span className="text-institucional text-lg font-bold tabular-nums">{formatearPuntaje(p.puntaje)}</span>
      {conJurados ? <CollarJurados calificaron={p.jurados ?? 0} total={totalJurados} /> : null}
      <span
        className={cn(
          "font-titulo text-institucional grid place-items-center rounded-t-xl text-3xl",
          alto ? "bg-rio h-20" : "bg-alegria h-14",
        )}
      >
        {p.puesto}.º
      </span>
    </li>
  )
}
