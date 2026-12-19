import { Trophy } from "lucide-react"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table"
import { cn } from "@/shared/lib/utils"
import {
  formatearPuntaje,
  ganadoras,
  NOTA_EMPATE,
  repartir,
  textoJurados,
  type Puesto,
  type RankingCategoria,
} from "../model/ranking"

interface Props {
  categoria: RankingCategoria
  /** Solo el admin ve cuántos jurados calificaron (los jurados reciben null). */
  conJurados: boolean
  totalJurados?: number
}

export function TablaRanking({ categoria, conJurados, totalJurados }: Props) {
  const { calificadas, porCalificar } = repartir(categoria)
  return (
    <Card className="overflow-hidden pt-0">
      <Revelacion categoria={categoria} />
      <CardHeader className={calificadas.length === 0 ? "pt-5" : undefined}>
        <CardTitle className="text-xl font-semibold">{categoria.nombre}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        {categoria.puestos.length === 0 ? (
          <p className="text-muted-foreground">Sin agrupaciones en competencia.</p>
        ) : calificadas.length === 0 ? (
          <SinCalificaciones porCalificar={porCalificar} />
        ) : (
          <>
            <Table aria-label={`Ranking de ${categoria.nombre}`} className="table-fixed">
              <colgroup>
                <col className="w-20" />
                <col />
                <col className="w-24" />
                {conJurados ? <col className="w-24 md:w-40" /> : null}
              </colgroup>
              <TableHeader>
                <TableRow>
                  <TableHead>Puesto</TableHead>
                  <TableHead>Agrupación</TableHead>
                  <TableHead className="pl-3 text-right">Puntaje</TableHead>
                  {conJurados ? (
                    <TableHead className="text-right whitespace-normal max-sm:sr-only">
                      Jurados que calificaron
                    </TableHead>
                  ) : null}
                </TableRow>
              </TableHeader>
              <TableBody>
                {calificadas.map((p) => (
                  <Fila key={p.grupoId} puesto={p} conJurados={conJurados} totalJurados={totalJurados} />
                ))}
              </TableBody>
            </Table>
            {porCalificar.length > 0 ? (
              <p className="text-muted-foreground text-sm">
                <span className="text-foreground font-semibold">Por calificar:</span>{" "}
                {porCalificar.map((p) => p.nombre).join(", ")}
              </p>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  )
}

function Fila({ puesto: p, conJurados, totalJurados }: { puesto: Puesto } & Omit<Props, "categoria">) {
  const primero = p.puesto === 1
  return (
    <TableRow className={cn(primero && "bg-exito/10 hover:bg-exito/15")}>
      <TableCell className="font-semibold tabular-nums">
        <span className="inline-flex items-center gap-1">
          {primero ? <Trophy className="text-institucional size-4" aria-label="Primer puesto" /> : null}
          {p.puesto}.º
        </span>
      </TableCell>
      <TableCell className={cn("whitespace-normal", primero && "font-semibold")}>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {p.nombre}
          {p.empate ? (
            <span className="border-aviso bg-aviso/25 text-institucional rounded-full border px-2 text-xs font-semibold">
              Empate
            </span>
          ) : null}
        </span>
      </TableCell>
      <TableCell className="text-right font-semibold tabular-nums">{formatearPuntaje(p.puntaje)}</TableCell>
      {conJurados ? (
        <TableCell className="text-right tabular-nums max-sm:hidden">{textoJurados(p.jurados, totalJurados)}</TableCell>
      ) : null}
    </TableRow>
  )
}

function SinCalificaciones({ porCalificar }: { porCalificar: Puesto[] }) {
  const n = porCalificar.length
  return (
    <div className="bg-muted/60 grid gap-1 rounded-lg border border-dashed px-4 py-3">
      <p className="font-semibold">Aún sin calificaciones</p>
      <p className="text-muted-foreground text-sm">
        {n === 1 ? "Falta 1 agrupación" : `Faltan ${n} agrupaciones`}: {porCalificar.map((p) => p.nombre).join(", ")}
      </p>
    </div>
  )
}

/** Momento de revelación: el ganador bajo el sol de rayos; si hay empate, se dice sin rodeos. */
function Revelacion({ categoria }: { categoria: RankingCategoria }) {
  const primeras = ganadoras(categoria)
  if (primeras.length === 0) return null
  const empate = primeras.length > 1
  return (
    <div className="text-institucional relative isolate overflow-hidden border-b border-dashed bg-[#fff9e0] px-5 pt-6 pb-5 md:px-6">
      <CapaAfiche id="mariposa-07" className="mariposas-flotan absolute top-3 right-4 -z-10 w-12 md:w-16" />
      <div className="animate-aparecer grid gap-1">
        <p className="text-sm font-semibold">
          {empate ? "Empate en el primer puesto" : "Ganadora"} · {categoria.nombre}
        </p>
        <p className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-titulo text-h2 md:text-h1">{primeras.map((g) => g.nombre).join(" y ")}</span>
          <span className="text-tradicion text-2xl font-bold tabular-nums">
            {formatearPuntaje(primeras[0]?.puntaje ?? null)}
          </span>
        </p>
        {empate ? <p className="text-sm">{NOTA_EMPATE}</p> : null}
      </div>
    </div>
  )
}
