import { z } from "zod"
import type { EstadoAgrupacion } from "../../shared/model/estado"
import { NOTA_MAXIMA, NOTA_MINIMA, type Criterio } from "./puntaje"

export interface ValoresCalificacion {
  notas: Record<string, number | null>
  penalizada: boolean
  motivo: string
}

export interface CalificacionValida {
  notas: Record<string, number>
  penalizada: boolean
  motivo: string
}

const notaValida = z.number().int().min(NOTA_MINIMA).max(NOTA_MAXIMA)

export function crearEsquemaCalificacion(criterios: readonly Criterio[]) {
  return z
    .object({
      notas: z.record(z.string(), notaValida.nullable()),
      penalizada: z.boolean(),
      motivo: z.string(),
    })
    .superRefine((valores, ctx) => {
      for (const criterio of criterios) {
        if (typeof valores.notas[criterio.id] !== "number") {
          ctx.addIssue({
            code: "custom",
            path: ["notas", criterio.id],
            message: `Elige una nota para ${criterio.nombre}`,
          })
        }
      }
      if (valores.penalizada && valores.motivo.trim() === "") {
        ctx.addIssue({ code: "custom", path: ["motivo"], message: "Escribe el motivo de la penalización" })
      }
    })
}

export function valoresIniciales(criterios: readonly Criterio[]): ValoresCalificacion {
  return { notas: Object.fromEntries(criterios.map((c) => [c.id, null])), penalizada: false, motivo: "" }
}

type Permiso = { puede: true } | { puede: false; motivo: string }

const motivos: Partial<Record<EstadoAgrupacion, string>> = {
  enviada: "Ya enviaste tu calificación para esta agrupación.",
  descalificada: "Esta agrupación fue descalificada.",
}

export function puedeCalificar(entrada: { calificacionHabilitada: boolean; estado: EstadoAgrupacion }): Permiso {
  if (!entrada.calificacionHabilitada) return { puede: false, motivo: "La calificación de este evento está cerrada." }
  const motivo = motivos[entrada.estado]
  return motivo ? { puede: false, motivo } : { puede: true }
}

/** Ayuda (no lista cerrada) tomada del reglamento. */
export const ejemplosDeMotivo =
  "Ej.: excedió los 15 minutos de presentación; cover calcado de la grabación original; cambio no autorizado de canciones o género."

/** Tras validar con el esquema, ninguna nota es null. */
export function aCalificacionValida(valores: ValoresCalificacion): CalificacionValida {
  const notas: Record<string, number> = {}
  for (const [id, nota] of Object.entries(valores.notas)) {
    if (nota === null) throw new Error(`Falta la nota de ${id}`)
    notas[id] = nota
  }
  return { notas, penalizada: valores.penalizada, motivo: valores.penalizada ? valores.motivo.trim() : "" }
}
