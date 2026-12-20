import { z } from "zod"

export interface Evento {
  id: string
  nombre: string
  inicio: string
  fin: string
  lugar: string
  descripcion: string
  /** Ruta en el bucket privado; null = la foto por defecto. */
  imagenRuta: string | null
  /** URL firmada de corta duración que emite el servidor al leer. */
  imagenUrl: string | null
  calificacionHabilitada: boolean
  rankingPublicado: boolean
}

export const DESCRIPCION_MAXIMA = 150

const fecha = (mensaje: string) => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, mensaje)

export const esquemaEvento = z
  .object({
    nombre: z.string().trim().min(1, "Escribe el nombre del evento").max(120, "Máximo 120 caracteres"),
    inicio: fecha("Elige la fecha de inicio"),
    fin: fecha("Elige la fecha de fin"),
    lugar: z.string().trim().min(1, "Escribe el lugar").max(160, "Máximo 160 caracteres"),
    descripcion: z.string().trim().max(DESCRIPCION_MAXIMA, `Máximo ${DESCRIPCION_MAXIMA} caracteres`),
  })
  .refine((e) => !e.inicio || !e.fin || e.fin >= e.inicio, {
    path: ["fin"],
    message: "La fecha de fin no puede ser anterior a la de inicio",
  })

export type ValoresEvento = z.input<typeof esquemaEvento>
export type EventoValido = z.output<typeof esquemaEvento>

export const eventoVacio: ValoresEvento = { nombre: "", inicio: "", fin: "", lugar: "", descripcion: "" }

export const aValores = (evento: Evento): ValoresEvento => ({
  nombre: evento.nombre,
  inicio: evento.inicio,
  fin: evento.fin,
  lugar: evento.lugar,
  descripcion: evento.descripcion,
})

/** Días del evento (cada uno es una «noche de presentación» posible). */
export function nochesDelEvento(inicio: string, fin: string): string[] {
  const noches: string[] = []
  for (
    let dia = new Date(`${inicio}T00:00:00Z`);
    dia <= new Date(`${fin}T00:00:00Z`);
    dia.setUTCDate(dia.getUTCDate() + 1)
  ) {
    noches.push(dia.toISOString().slice(0, 10))
  }
  return noches
}

export type Interruptor = "calificacion" | "ranking"

export function textoInterruptor(interruptor: Interruptor, activar: boolean) {
  if (interruptor === "calificacion") {
    return activar
      ? {
          titulo: "¿Habilitar la calificación?",
          descripcion: "Los jurados asignados podrán enviar calificaciones.",
          confirmar: "Habilitar",
        }
      : {
          titulo: "¿Cerrar la calificación?",
          descripcion: "Los jurados ya no podrán enviar calificaciones. Lo enviado se conserva.",
          confirmar: "Cerrar calificación",
        }
  }
  return activar
    ? {
        titulo: "¿Publicar el ranking?",
        descripcion: "Los jurados podrán ver el ranking por categoría (solo promedios).",
        confirmar: "Publicar",
      }
    : { titulo: "¿Ocultar el ranking?", descripcion: "Los jurados dejarán de ver el ranking.", confirmar: "Ocultar" }
}

/** El próximo evento que aún no termina (el de inicio más cercano); undefined si todos pasaron. */
export function eventoProximo<T extends Pick<Evento, "id" | "inicio" | "fin">>(eventos: readonly T[], hoy: string) {
  return eventos.filter((e) => e.fin >= hoy).toSorted((a, b) => a.inicio.localeCompare(b.inicio))[0]
}
