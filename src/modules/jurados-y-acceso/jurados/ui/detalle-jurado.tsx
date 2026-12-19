import { AvatarRombo } from "@/shared/components/afiche"
import { BarraAvance } from "@/shared/components/barra-avance"
import { formatearMomento } from "@/shared/lib/fechas"
import type { FichaJurado } from "../model/ficha-jurado"

export function DetalleJurado({ ficha }: { ficha: FichaJurado }) {
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <AvatarRombo nombre={ficha.nombre} className="size-14" />
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-sm">
          <dt className="text-muted-foreground">Usuario</dt>
          <dd className="font-mono">{ficha.usuario}</dd>
          <dt className="text-muted-foreground">Última</dt>
          <dd>{ficha.ultima ? formatearMomento(ficha.ultima) : "Sin calificaciones"}</dd>
        </dl>
      </div>
      <section className="grid gap-2">
        <h3 className="text-sm">Eventos asignados</h3>
        {ficha.eventos.length === 0 ? (
          <p className="text-muted-foreground text-sm">Ninguno todavía.</p>
        ) : (
          <ul className="grid gap-1 text-sm">
            {ficha.eventos.map((e) => (
              <li key={e.id}>{e.nombre}</li>
            ))}
          </ul>
        )}
      </section>
      {ficha.total > 0 ? (
        <section className="grid gap-2">
          <h3 className="text-sm">
            Calificadas: {ficha.enviadas} de {ficha.total}
          </h3>
          <BarraAvance valor={ficha.enviadas} maximo={ficha.total} etiqueta="Avance" />
        </section>
      ) : null}
    </div>
  )
}
