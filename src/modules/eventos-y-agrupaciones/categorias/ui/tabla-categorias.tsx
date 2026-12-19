import { Button } from "@/shared/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table"
import { puedeBorrarCategoria, type Categoria } from "../model/categoria"

interface Props {
  categorias: readonly Categoria[]
  onEditar: (categoria: Categoria) => void
  onBorrar: (categoria: Categoria) => void
}

export function TablaCategorias({ categorias, onEditar, onBorrar }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Orden</TableHead>
          <TableHead>Categoría</TableHead>
          <TableHead className="text-right">Agrupaciones</TableHead>
          <TableHead className="w-44">
            <span className="sr-only">Acciones</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {categorias.map((c) => (
          <TableRow key={c.id}>
            <TableCell className="tabular-nums">{c.orden}</TableCell>
            <TableCell>
              <span className="font-medium">{c.nombre}</span>
              {c.descripcion ? (
                <span className="text-muted-foreground block text-sm whitespace-normal">{c.descripcion}</span>
              ) : null}
            </TableCell>
            <TableCell className="text-right tabular-nums">{c.agrupaciones}</TableCell>
            <TableCell className="text-right">
              <Button variant="ghost" size="sm" aria-label={`Editar ${c.nombre}`} onClick={() => onEditar(c)}>
                Editar
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Borrar ${c.nombre}`}
                disabled={!puedeBorrarCategoria(c)}
                title={puedeBorrarCategoria(c) ? undefined : "Tiene agrupaciones: no se puede borrar"}
                onClick={() => onBorrar(c)}
              >
                Borrar
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
