import type { ReactNode } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table"
import type { Jurado } from "../model/jurado"

interface Props {
  jurados: readonly Jurado[]
  renderAcciones: (jurado: Jurado) => ReactNode
  vacio: string
}

export function TablaJurados({ jurados, renderAcciones, vacio }: Props) {
  if (jurados.length === 0) return <p className="text-muted-foreground">{vacio}</p>
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nombre</TableHead>
          <TableHead>Usuario</TableHead>
          <TableHead className="w-40">
            <span className="sr-only">Acciones</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {jurados.map((j) => (
          <TableRow key={j.id}>
            <TableCell className="font-medium">{j.nombre}</TableCell>
            <TableCell className="font-mono">{j.usuario}</TableCell>
            <TableCell className="text-right">{renderAcciones(j)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
