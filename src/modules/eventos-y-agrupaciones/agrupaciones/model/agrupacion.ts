import { z } from "zod"

export interface Representante {
  nombre: string
  correo: string
  telefono: string
}

export interface AgrupacionAdmin {
  id: string
  nombre: string
  orden: number
  noche: string
  integrantes: number | null
  categoria: { id: string; nombre: string }
  descalificada: boolean
  motivoDescalificacion: string | null
  calificaciones: number
  jurados?: string[]
}

export const esquemaAgrupacion = z
  .object({
    nombre: z.string().trim().min(1, "Escribe el nombre de la agrupación").max(120, "Máximo 120 caracteres"),
    categoriaId: z.string().min(1, "Elige la categoría"),
    noche: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Elige la noche de presentación"),
    orden: z
      .number({ error: "Escribe el orden de salida" })
      .int("Usa un número entero")
      .positive("El orden empieza en 1"),
    integrantes: z.number().int("Usa un número entero").positive("Debe ser mayor que 0").nullable(),
    representanteNombre: z.string().trim().max(120),
    representanteCorreo: z.union([z.literal(""), z.email("Correo no válido")]),
    representanteTelefono: z.string().trim().max(30),
  })
  .refine((a) => a.representanteNombre !== "" || (a.representanteCorreo === "" && a.representanteTelefono === ""), {
    path: ["representanteNombre"],
    message: "Escribe el nombre del representante",
  })

export type ValoresAgrupacion = {
  nombre: string
  categoriaId: string
  noche: string
  orden: number | null
  integrantes: number | null
  representanteNombre: string
  representanteCorreo: string
  representanteTelefono: string
}
export type AgrupacionValida = z.output<typeof esquemaAgrupacion>

export const esquemaDescalificacion = z.object({
  motivo: z.string().trim().min(1, "Escribe el motivo de la descalificación").max(300, "Máximo 300 caracteres"),
})

/** La base lo garantiza (FK de scores y trigger); la UI lo anticipa. */
export const puedeBorrarAgrupacion = (a: Pick<AgrupacionAdmin, "calificaciones">) => a.calificaciones === 0
export const categoriaBloqueada = (a: Pick<AgrupacionAdmin, "calificaciones">) => a.calificaciones > 0

export const siguienteOrdenDeSalida = (lista: ReadonlyArray<Pick<AgrupacionAdmin, "orden">>) =>
  lista.reduce((max, a) => Math.max(max, a.orden), 0) + 1

const MAXIMO_REGLAMENTO = 26

/** members_count es informativo (spec v1.1): solo se muestra la referencia del reglamento. */
export function ayudaIntegrantes(integrantes: number | null): string {
  const referencia = "Referencia del reglamento: 5 a 20 músicos y hasta 6 bailarines."
  return integrantes !== null && integrantes > MAXIMO_REGLAMENTO
    ? `Supera los ${MAXIMO_REGLAMENTO} del reglamento. ${referencia}`
    : referencia
}
