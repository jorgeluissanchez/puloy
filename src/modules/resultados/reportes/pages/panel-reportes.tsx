import { TarjetaReporte } from "../ui/tarjeta-reporte"

const rutaReporte = (eventoId: string, tipo: "resultados" | "ganadores") =>
  `/admin/eventos/${eventoId}/reportes/${tipo}`

export function PanelReportes({ eventoId }: { eventoId: string }) {
  return (
    <section aria-label="Reportes" className="grid gap-4 md:grid-cols-2">
      <TarjetaReporte
        titulo="Resultados"
        descripcion="«Resultados de la Votación»: una página por categoría con puntaje, promedio por criterio, penalizaciones, empates y descalificadas al final."
        href={rutaReporte(eventoId, "resultados")}
      />
      <TarjetaReporte
        titulo="Ganadores"
        descripcion="Una hoja con la agrupación ganadora de cada categoría (todas, si hay empate en el primer puesto)."
        href={rutaReporte(eventoId, "ganadores")}
      />
      <p className="text-muted-foreground text-sm md:col-span-2">
        Se generan al momento con las calificaciones vigentes. Revisa que la calificación esté cerrada antes de
        entregarlos.
      </p>
    </section>
  )
}
