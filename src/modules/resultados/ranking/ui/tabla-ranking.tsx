import { Trophy } from "lucide-react"
import { Badge } from "@/shared/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table"
import { etiquetaPuesto, formatearPuntaje, type RankingCategoria } from "../model/ranking"

/** `conJurados`: solo el admin ve cuántos jurados calificaron (los jurados reciben null). */
export function TablaRanking({ categoria, conJurados }: { categoria: RankingCategoria; conJurados: boolean }) {
  return (
    <Card>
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
