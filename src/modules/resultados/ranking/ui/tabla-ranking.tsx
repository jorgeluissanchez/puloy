import { Trophy } from "lucide-react"
import { RamoEsquina } from "@/shared/components/ilustraciones"
import { Badge } from "@/shared/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table"
import { etiquetaPuesto, formatearPuntaje, type RankingCategoria } from "../model/ranking"

/** `conJurados`: solo el admin ve cuántos jurados calificaron (los jurados reciben null). */
export function TablaRanking({ categoria, conJurados }: { categoria: RankingCategoria; conJurados: boolean }) {
  return (
    <Card className="overflow-hidden pt-0">
      <Revelacion categoria={categoria} />
      <CardHeader>
        <CardTitle className="text-xl font-semibold">{categoria.nombre}</CardTitle>
      </CardHeader>
      <CardContent>
        {categoria.puestos.length === 0 ? (
          <p className="text-muted-foreground">Sin agrupaciones en competencia.</p>
        ) : (
          <Table aria-label={`Ranking de ${categoria.nombre}`}>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">Puesto</TableHead>
                <TableHead>Agrupación</TableHead>
                <TableHead className="text-right">Puntaje</TableHead>
                {conJurados ? <TableHead className="text-right">Jurados</TableHead> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {categoria.puestos.map((p) => (
                <TableRow key={p.grupoId} className={p.puesto === 1 ? "bg-accent/40 font-semibold" : undefined}>
                  <TableCell className="tabular-nums">{etiquetaPuesto(p)}</TableCell>
                  <TableCell className="whitespace-normal">
                    {p.nombre}
                    {p.puesto === 1 ? (
                      <Badge className="ml-2">
                        <Trophy aria-hidden />
                        Ganador
                      </Badge>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatearPuntaje(p.puntaje)}</TableCell>
                  {conJurados ? <TableCell className="text-right tabular-nums">{p.jurados ?? 0}</TableCell> : null}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

/** Momento de revelación: el ganador bajo el sol de rayos, entre cayenas. */
function Revelacion({ categoria }: { categoria: RankingCategoria }) {
  const ganadores = categoria.puestos.filter((p) => p.puesto === 1)
  if (ganadores.length === 0) return null
  return (
    <div className="papel text-institucional relative isolate overflow-hidden px-5 pt-8 pb-6 md:px-6">
      <RamoEsquina animada lado="derecha" className="absolute -top-3 -right-3 -z-10 w-28 md:w-36" />
      <div className="animate-aparecer grid gap-1">
        <p className="text-sm font-semibold">
          {ganadores.length > 1 ? "Ganadoras en empate" : "Ganadora"} · {categoria.nombre}
        </p>
        {ganadores.map((g) => (
          <p key={g.grupoId} className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="font-titulo text-h2 md:text-h1">{g.nombre}</span>
            <span className="text-tradicion text-2xl font-bold tabular-nums">{formatearPuntaje(g.puntaje)}</span>
          </p>
        ))}
      </div>
    </div>
  )
}
