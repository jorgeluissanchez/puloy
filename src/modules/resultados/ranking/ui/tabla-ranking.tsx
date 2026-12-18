import { Trophy } from "lucide-react"
import { EscenaNocturna, imagenesEscena, Papelillo } from "@/shared/components/escena"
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
        <CardTitle className="font-titulo text-2xl">{categoria.nombre}</CardTitle>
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

/** Momento de revelación: el ganador bajo el confeti antes de la tabla. */
function Revelacion({ categoria }: { categoria: RankingCategoria }) {
  const ganadores = categoria.puestos.filter((p) => p.puesto === 1)
  if (ganadores.length === 0) return null
  return (
    <EscenaNocturna imagen={imagenesEscena.confeti} haces={false} className="px-5 pt-10 pb-6 md:px-6">
      <Papelillo cantidad={14} />
      <div className="animate-revelar relative grid gap-1">
        <p className="text-alegria text-sm font-semibold">
          {ganadores.length > 1 ? "Ganadoras en empate" : "Ganadora"} · {categoria.nombre}
        </p>
        {ganadores.map((g) => (
          <p
            key={g.grupoId}
            className="font-titulo flex flex-wrap items-baseline justify-between gap-x-4 text-h2 md:text-h1"
          >
            <span>{g.nombre}</span>
            <span className="text-alegria tabular-nums">{formatearPuntaje(g.puntaje)}</span>
          </p>
        ))}
      </div>
    </EscenaNocturna>
  )
}
