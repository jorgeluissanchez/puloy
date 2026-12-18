import { formatearPuntaje } from "../../ranking/model/ranking"

export interface FilaResultado {
  nombre: string
  puntaje: string
  ganador: boolean
  empate: boolean
  puesto: number | null
  promedios: string[]
  penalizaciones: number
}

export interface CategoriaResultado {
  nombre: string
  filas: FilaResultado[]
  descalificadas: { nombre: string; motivo: string }[]
}

export interface ReporteResultados {
  evento: string
  fechas: string
  lugar: string
  generado: string
  criterios: { nombre: string; peso: number }[]
  categorias: CategoriaResultado[]
}

export interface ReporteGanadores {
  evento: string
  fechas: string
  lugar: string
  generado: string
  categorias: { nombre: string; ganadoras: { nombre: string; puntaje: string }[]; empate: boolean }[]
}

/** Entrada ya mapeada desde `get_report_data` (el mapper vive en `api/`). */
export interface EntradaReporte {
  evento: { nombre: string; fechas: string; lugar: string }
  generado: string
  criterios: { id: string; nombre: string; peso: number }[]
  categorias: { id: string; nombre: string }[]
  ranking: { categoriaId: string; grupoId: string; puntaje: number | null; puesto: number | null; empate: boolean }[]
  grupos: {
    id: string
    nombre: string
    categoriaId: string
    descalificada: boolean
    motivo: string | null
    penalizaciones: number
    promedios: Record<string, number | null>
  }[]
}

const formatoPromedio = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const promedio = (valor: number | null | undefined) =>
  valor === null || valor === undefined ? "—" : formatoPromedio.format(valor)

/** Formato del cliente (2025) + 2027: 2 decimales, promedio por criterio, penalizaciones, empates y descalificadas al final. */
export function armarReporteResultados(e: EntradaReporte): ReporteResultados {
  const grupos = new Map(e.grupos.map((g) => [g.id, g]))
  return {
    evento: e.evento.nombre,
    fechas: e.evento.fechas,
    lugar: e.evento.lugar,
    generado: e.generado,
    criterios: e.criterios.map((c) => ({ nombre: c.nombre, peso: c.peso })),
    categorias: e.categorias.map((categoria) => ({
      nombre: categoria.nombre,
      filas: e.ranking
        .filter((r) => r.categoriaId === categoria.id)
        .map((r) => {
          const grupo = grupos.get(r.grupoId)
          return {
            nombre: grupo?.nombre ?? "",
            puntaje: formatearPuntaje(r.puntaje),
            ganador: r.puesto === 1,
            empate: r.empate,
            puesto: r.puesto,
            promedios: e.criterios.map((c) => promedio(grupo?.promedios[c.id])),
            penalizaciones: grupo?.penalizaciones ?? 0,
          }
        }),
      descalificadas: e.grupos
        .filter((g) => g.categoriaId === categoria.id && g.descalificada)
        .map((g) => ({ nombre: g.nombre, motivo: g.motivo ?? "" })),
    })),
  }
}

export function armarReporteGanadores(e: EntradaReporte): ReporteGanadores {
  const resultados = armarReporteResultados(e)
  return {
    evento: resultados.evento,
    fechas: resultados.fechas,
    lugar: resultados.lugar,
    generado: resultados.generado,
    categorias: resultados.categorias.map((c) => {
      const ganadoras = c.filas.filter((f) => f.ganador).map((f) => ({ nombre: f.nombre, puntaje: f.puntaje }))
      return { nombre: c.nombre, ganadoras, empate: ganadoras.length > 1 }
    }),
  }
}

export const TIPOS_REPORTE = ["resultados", "ganadores"] as const
export type TipoReporte = (typeof TIPOS_REPORTE)[number]
export const esTipoReporte = (valor: string): valor is TipoReporte =>
  (TIPOS_REPORTE as readonly string[]).includes(valor)

export const nombreArchivo = (tipo: TipoReporte, evento: string) =>
  `${tipo === "resultados" ? "resultados-por-categoria" : "ganadores"}-${evento
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}.pdf`
