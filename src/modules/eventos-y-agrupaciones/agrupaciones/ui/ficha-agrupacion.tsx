import { formatearNoche } from "@/shared/lib/fechas"
import type { AgrupacionAdmin, Representante } from "../model/agrupacion"

export function FichaAgrupacion({
  agrupacion,
  representante,
}: {
  agrupacion: AgrupacionAdmin
  representante: Representante | null
}) {
  const filas: Array<[string, string]> = [
    ["Categoría", agrupacion.categoria.nombre],
    ["Noche de presentación", formatearNoche(agrupacion.noche)],
    ["Orden de salida", String(agrupacion.orden)],
    ["Integrantes", agrupacion.integrantes === null ? "Sin dato" : String(agrupacion.integrantes)],
    ["Calificaciones recibidas", String(agrupacion.calificaciones)],
  ]
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section aria-label="Datos de la agrupación" className="bg-card rounded-3xl border p-5">
        <dl className="grid gap-2">
          {filas.map(([titulo, valor]) => (
            <div key={titulo} className="flex justify-between gap-4 border-b pb-2 last:border-0">
              <dt className="text-muted-foreground">{titulo}</dt>
              <dd className="text-right font-medium first-letter:uppercase">{valor}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-label="Representante" className="bg-card grid content-start gap-2 rounded-3xl border p-5">
        <h3>Representante</h3>
        {representante ? (
          <>
            <p className="font-medium">{representante.nombre}</p>
            {representante.correo ? <p className="text-sm">{representante.correo}</p> : null}
            {representante.telefono ? <p className="text-sm tabular-nums">{representante.telefono}</p> : null}
          </>
        ) : (
          <p className="text-muted-foreground text-sm">Sin representante registrado.</p>
        )}
      </section>
    </div>
  )
}
