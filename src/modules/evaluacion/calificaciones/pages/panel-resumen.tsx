"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { Rotulo } from "@/shared/components/rotulo"
import { IconoCategoria } from "@/shared/components/icono-categoria"
import { porcentaje } from "../../shared/model/avance"
import { avanceJuradosQuery } from "../api/avance"
import type { AvanceJurado } from "../model/avance-jurados"
import { GafeteAvance } from "../ui/gafete-avance"
import { MedidorGuirnalda } from "../ui/medidor-guirnalda"
import { IconoCollar, IconoSellos, PlacaCifra } from "../ui/placa-cifra"

/** Portada del evento: cifras con su historia y el avance de cada jurado. */
export function PanelResumen({ eventoId }: { eventoId: string }) {
  const [viendo, setViendo] = useState<AvanceJurado | null>(null)
  const avance = useQuery(avanceJuradosQuery(eventoId))
  if (avance.isPending) return <Cargando texto="Contando lo que ha pasado esta noche…" />
  if (avance.isError) return <ErrorDeCarga />

  const total = avance.data.reduce((s, j) => s + j.avance.total, 0)
  const enviadas = avance.data.reduce((s, j) => s + j.avance.enviadas, 0)
  const enCompetencia = avance.data[0]?.avance.total ?? 0
  const alDia = avance.data.filter((j) => j.pendientes.length === 0).length

  return (
    <div className="grid gap-8">
      <section aria-labelledby="portada" className="grid gap-3">
        <Rotulo id="portada">Así va la noche</Rotulo>
        <div className="grid items-center gap-5 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          {enviadas === 0 ? (
            <p className="text-institucional max-w-prose text-lg text-balance">
              Aún no hay calificaciones. Activa la calificación cuando empiece la noche y aquí verás cómo avanza.
            </p>
          ) : (
            <MedidorGuirnalda porcentaje={porcentaje({ enviadas, total })} />
          )}
          <div className="grid gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
            <PlacaCifra icono={<IconoCollar />} valor={enviadas} de={total} texto="calificaciones recibidas" />
            <PlacaCifra icono={<IconoSellos />} valor={alDia} de={avance.data.length} texto="jurados terminaron" />
            <PlacaCifra
              icono={<IconoCategoria nombre="Salsa" className="size-6" />}
              valor={enCompetencia}
              texto="agrupaciones en competencia"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="avance-jurados" className="grid gap-3">
        <Rotulo id="avance-jurados">Avance por jurado</Rotulo>
        {avance.data.length === 0 ? (
          <p className="text-muted-foreground">Asigna jurados al evento para ver aquí cómo avanza cada uno.</p>
        ) : (
          <ul className="flex flex-wrap justify-center gap-4">
            {avance.data.map((j) => (
              <li key={j.id} className="basis-full md:basis-[calc(50%-0.5rem)] 2xl:basis-[calc(33.333%-0.67rem)]">
                <GafeteAvance jurado={j} onVerPendientes={() => setViendo(j)} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <DialogoFormulario
        abierto={viendo !== null}
        onCerrar={() => setViendo(null)}
        titulo={`Pendientes de ${viendo?.nombre ?? ""}`}
      >
        <ol className="grid max-h-[60vh] gap-1 overflow-y-auto text-sm">
          {viendo?.pendientes.map((p) => (
            <li key={p.id} className="flex gap-3 border-b py-1.5 last:border-0">
              <span className="text-muted-foreground w-6 text-right tabular-nums">{p.orden}</span>
              {p.nombre}
            </li>
          ))}
        </ol>
      </DialogoFormulario>
    </div>
  )
}
