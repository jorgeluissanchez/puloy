"use client"

import { UserPlus } from "lucide-react"
import { useState } from "react"
import { ContornoGuirnalda } from "@/shared/components/tarjeta-crear"
import { Button } from "@/shared/ui/button"
import { TrazoSubrayado } from "@/shared/components/trazos"
import { SelectTinta } from "@/shared/forms/select-tinta"
import type { Jurado } from "../model/jurado"

const CLASE_TARJETA = "con-guirnalda relative isolate grid h-full min-h-56 content-center gap-3 p-6"

/** Última tarjeta de la grilla: asignar otro jurado, o un aviso amable si ya están todos. */
export function AsignarJurado({
  disponibles,
  onAsignar,
}: {
  disponibles: readonly Jurado[]
  onAsignar: (id: string) => Promise<void>
}) {
  const [elegido, setElegido] = useState("")
  const [enviando, setEnviando] = useState(false)
  if (disponibles.length === 0)
    return (
      <div className={CLASE_TARJETA}>
        <ContornoGuirnalda />
        <p className="font-titulo text-institucional text-xl">¡La mesa está completa!</p>
        <p className="text-base">Todos los jurados están asignados a esta noche.</p>
      </div>
    )
  return (
    <form
      aria-label="Asignar jurado"
      className={CLASE_TARJETA}
      onSubmit={async (e) => {
        e.preventDefault()
        setEnviando(true)
        try {
          await onAsignar(elegido)
          setElegido("")
        } finally {
          setEnviando(false)
        }
      }}
    >
      <ContornoGuirnalda />
      <p className="font-titulo text-institucional flex items-center gap-2 text-xl">
        <UserPlus aria-hidden className="size-6" />
        Asignar jurado
      </p>
      <div className="group/rotulado grid gap-0.5">
        <label htmlFor="jurado-por-asignar" className="text-institucional text-lg leading-tight font-semibold">
          Jurado
        </label>
        <SelectTinta
          id="jurado-por-asignar"
          valor={elegido}
          onCambiar={setElegido}
          placeholder="Elige un jurado"
          opciones={disponibles.map((j) => ({ valor: j.id, etiqueta: `${j.nombre} (${j.usuario})` }))}
        />
        <div className="relative -mt-1 h-3.5">
          <TrazoSubrayado className="absolute inset-0 text-[#0D2436]/35" />
          <TrazoSubrayado className="trazo-enfoque text-tradicion absolute inset-0" />
        </div>
      </div>
      <Button type="submit" className="h-12" disabled={!elegido || enviando}>
        Asignar
      </Button>
    </form>
  )
}
