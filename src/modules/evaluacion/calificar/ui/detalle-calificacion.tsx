import type { Calificacion } from "../model/ficha"
import type { Criterio } from "../model/puntaje"

const formatoHora = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short" })

export function DetalleCalificacion({
  criterios,
  calificacion,
}: {
  criterios: readonly Criterio[]
  calificacion: Calificacion
}) {
  return (
    <section
      aria-label={calificacion.anulada ? "Calificación anulada" : "Tu calificación"}
      className="bg-card grid gap-4 rounded-3xl border p-5"
    >
      <div className="flex items-baseline justify-between">
        <span className="text-muted-foreground text-sm">Enviada el {formatoHora.format(calificacion.enviadaEn)}</span>
        <span className="font-titulo text-h1 tabular-nums">{calificacion.total.toFixed(2)}</span>
      </div>
      <dl className="grid gap-2">
        {criterios.map((criterio) => (
          <div key={criterio.id} className="flex justify-between gap-4 border-b pb-2 last:border-0">
            <dt>{criterio.nombre}</dt>
            <dd className="font-semibold tabular-nums">{calificacion.notas[criterio.id] ?? "—"}</dd>
          </div>
        ))}
      </dl>
      {calificacion.penalizada ? <p className="text-sm">Penalización: {calificacion.motivoPenalizacion}</p> : null}
      {calificacion.anulada ? (
        <p className="bg-muted rounded-2xl p-3 text-sm">
          <strong>Anulada por la administración.</strong> Motivo: {calificacion.motivoAnulacion}
        </p>
      ) : null}
    </section>
  )
}
