"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { supabaseNavegador } from "@/platform/supabase"
import { BarraAvance } from "@/shared/components/barra-avance"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { AvatarRombo } from "@/shared/components/afiche"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { Rotulo } from "@/shared/components/rotulo"
import { Button } from "@/shared/ui/button"
import { porcentaje } from "../../shared/model/avance"
import { avanceJuradosQuery } from "../api/avance"
import type { AvanceJurado } from "../model/avance-jurados"

function Cifra({ valor, de, texto }: { valor: number | string; de?: number; texto: string }) {
  return (
    <div className="grid">
      <span className="text-4xl leading-none font-black tabular-nums md:text-5xl">
        {valor}
        {de !== undefined ? <span className="text-muted-foreground text-xl font-semibold"> de {de}</span> : null}
      </span>
      <span className="text-muted-foreground text-sm">{texto}</span>
    </div>
  )
}

/** Portada del evento: cifras con su historia y el avance de cada jurado. */
export function PanelResumen({ eventoId }: { eventoId: string }) {
  const [viendo, setViendo] = useState<AvanceJurado | null>(null)
  const avance = useQuery(avanceJuradosQuery(supabaseNavegador(), eventoId))
  if (avance.isPending) return <Cargando texto="Contando lo que ha pasado esta noche…" />
  if (avance.isError) return <ErrorDeCarga />

  const total = avance.data.reduce((s, j) => s + j.avance.total, 0)
  const enviadas = avance.data.reduce((s, j) => s + j.avance.enviadas, 0)
  const enCompetencia = avance.data[0]?.avance.total ?? 0
  const alDia = avance.data.filter((j) => j.pendientes.length === 0).length

  return (
    <div className="grid gap-8">
      <section
        aria-labelledby="portada"
        className="relative isolate grid gap-6 overflow-hidden rounded-2xl border bg-white p-5 md:p-7"
      >
        <CapaAfiche id="perro" className="absolute -right-6 -bottom-3 -z-10 hidden w-44 opacity-95 sm:block md:w-52" />
        <div className="pr-24">
          <h2 id="portada" className="font-titulo text-h3 md:text-h2">
            Así va la noche
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-5 sm:pr-36 md:pr-44 xl:grid-cols-4">
          <Cifra valor={`${porcentaje({ enviadas, total })} %`} texto="avance de la noche" />
          <Cifra valor={enviadas} de={total} texto="calificaciones recibidas" />
          <Cifra valor={alDia} de={avance.data.length} texto="jurados terminaron" />
          <Cifra valor={enCompetencia} texto="agrupaciones en competencia" />
        </div>
      </section>

      <section aria-labelledby="avance-jurados" className="grid gap-3">
        <Rotulo id="avance-jurados">Avance por jurado</Rotulo>
        {avance.data.length === 0 ? (
          <p className="text-muted-foreground">Asigna jurados al evento para ver aquí cómo avanza cada uno.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {avance.data.map((j) => (
              <li key={j.id} className="bg-card grid gap-3 rounded-xl border p-4">
                <div className="flex items-center gap-3">
                  <AvatarRombo nombre={j.nombre} />
                  <div className="grid min-w-0 flex-1">
                    <p className="leading-tight font-semibold">{j.nombre}</p>
                    <p className="text-muted-foreground text-sm tabular-nums">
                      {j.avance.enviadas} de {j.avance.total} calificadas
                    </p>
                  </div>
                  <span className="text-2xl font-black tabular-nums">{porcentaje(j.avance)} %</span>
                </div>
                <BarraAvance valor={j.avance.enviadas} maximo={j.avance.total} etiqueta={`Avance de ${j.nombre}`} />
                {j.pendientes.length === 0 ? (
                  <p className="text-muted-foreground text-sm">Terminó.</p>
                ) : (
                  <Button variant="link" className="h-auto w-fit p-0" onClick={() => setViendo(j)}>
                    Ver pendientes ({j.pendientes.length})
                  </Button>
                )}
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
