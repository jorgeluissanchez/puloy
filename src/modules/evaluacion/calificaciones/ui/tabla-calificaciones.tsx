import { Ban } from "lucide-react"
import { formatearMomento } from "@/shared/lib/fechas"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table"
import type { CalificacionAdmin } from "../model/calificacion-admin"

interface Props {
  calificaciones: readonly CalificacionAdmin[]
  mostrarAgrupacion: boolean
  onAnular: (calificacion: CalificacionAdmin) => void
}

const formatoTotal = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function TablaCalificaciones({ calificaciones, mostrarAgrupacion, onAnular }: Props) {
  if (calificaciones.length === 0)
    return <p className="text-muted-foreground">No hay calificaciones con este filtro.</p>
  return (
    // En móvil cada calificación se apila como una ficha: sin scroll horizontal.
    <Table className="max-md:block max-md:[&_tbody]:block max-md:[&_tbody_tr]:grid max-md:[&_tbody_tr]:gap-1.5 max-md:[&_tbody_tr]:py-3 max-md:[&_td]:p-0 max-md:[&_td]:text-left max-md:[&_td]:whitespace-normal max-md:[&_thead]:sr-only">
      <TableHeader>
        <TableRow>
          {mostrarAgrupacion ? <TableHead>Agrupación</TableHead> : null}
          <TableHead>Jurado</TableHead>
          <TableHead>Notas</TableHead>
          <TableHead className="text-right">Total</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead className="w-28">
            <span className="sr-only">Acciones</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {calificaciones.map((c) => (
          <TableRow key={c.id} className={c.anulacion ? "text-muted-foreground" : undefined}>
            {mostrarAgrupacion ? (
              <TableCell>
                <span className="font-medium">
                  {c.grupo.orden}. {c.grupo.nombre}
                </span>
                <span className="text-muted-foreground block text-sm">{c.grupo.categoria}</span>
              </TableCell>
            ) : null}
            <TableCell>
              {c.jurado.nombre}
              <span className="text-muted-foreground block text-sm">{formatearMomento(c.enviadaEl)}</span>
            </TableCell>
            <TableCell>
              <ul className="flex flex-wrap gap-1" aria-label={`Notas de ${c.jurado.nombre}`}>
                {c.notas.map((n) => (
                  <li
                    key={n.criterio}
                    title={`${n.criterio} (${n.peso} %)`}
                    className="bg-muted rounded-full px-2 text-sm tabular-nums"
                  >
                    {n.valor}
                  </li>
                ))}
              </ul>
              {c.penalizada ? (
                <span className="block text-sm whitespace-normal">Penalización: {c.motivoPenalizacion}</span>
              ) : null}
            </TableCell>
            <TableCell className="text-right font-semibold tabular-nums">{formatoTotal.format(c.total)}</TableCell>
            <TableCell className="whitespace-normal">
              {c.anulacion ? (
                <>
                  <Badge variant="outline">Anulada</Badge>
                  <span className="block text-sm">{c.anulacion.motivo}</span>
                </>
              ) : (
                <Badge variant="secondary">Vigente</Badge>
              )}
            </TableCell>
            <TableCell className="text-right">
              {c.anulacion ? null : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onAnular(c)}
                  aria-label={`Anular calificación de ${c.jurado.nombre} a ${c.grupo.nombre}`}
                >
                  <Ban aria-hidden />
                  Anular
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
