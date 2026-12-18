import { z } from "zod"

export interface Categoria {
  id: string
  nombre: string
  descripcion: string
  orden: number
  agrupaciones: number
}

export const esquemaCategoria = z.object({
  nombre: z.string().trim().min(1, "Escribe el nombre de la categoría").max(60, "Máximo 60 caracteres"),
  descripcion: z.string().trim().max(200, "Máximo 200 caracteres"),
  orden: z.number({ error: "Escribe el orden" }).int("Usa un número entero").min(0, "El orden no puede ser negativo"),
})

export type ValoresCategoria = { nombre: string; descripcion: string; orden: number | null }
export type CategoriaValida = z.output<typeof esquemaCategoria>

/** Se borra solo si no tiene agrupaciones (la base lo garantiza con la FK). */
export const puedeBorrarCategoria = (c: Pick<Categoria, "agrupaciones">) => c.agrupaciones === 0

export const siguienteOrden = (categorias: ReadonlyArray<Pick<Categoria, "orden">>) =>
  categorias.reduce((max, c) => Math.max(max, c.orden), 0) + 1
