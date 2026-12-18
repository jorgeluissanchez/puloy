export interface FichaAgrupacion {
  id: string
  nombre: string
  orden: number
  noche: string
  integrantes: number | null
  categoria: string
  descalificada: boolean
  motivoDescalificacion: string | null
  evento: { id: string; nombre: string; calificacionHabilitada: boolean }
}

export interface Calificacion {
  id: string
  total: number
  penalizada: boolean
  motivoPenalizacion: string | null
  enviadaEn: Date
  anulada: boolean
  motivoAnulacion: string | null
  notas: Record<string, number>
}
