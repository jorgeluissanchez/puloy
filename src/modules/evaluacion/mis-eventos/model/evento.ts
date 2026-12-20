import type { Avance } from "../../shared/model/avance"

export interface EventoDelJurado {
  id: string
  nombre: string
  inicio: string
  fin: string
  lugar: string
  imagenUrl: string | null
  calificacionHabilitada: boolean
  rankingPublicado: boolean
  avance: Avance
}
