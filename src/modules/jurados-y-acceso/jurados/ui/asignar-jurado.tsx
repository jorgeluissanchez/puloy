"use client"

import { UserPlus } from "lucide-react"
import { useState } from "react"
import { ContornoGuirnalda } from "@/shared/components/tarjeta-crear"
import { Button } from "@/shared/ui/button"
import { Label } from "@/shared/ui/label"
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select"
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
      <div className="grid gap-1.5">
        <Label htmlFor="jurado-por-asignar">Jurado</Label>
        <NativeSelect
          id="jurado-por-asignar"
          className="w-full [&_select]:h-12 [&_select]:text-base"
          value={elegido}
          onChange={(e) => setElegido(e.target.value)}
        >
          <NativeSelectOption value="">Elige un jurado</NativeSelectOption>
          {disponibles.map((j) => (
            <NativeSelectOption key={j.id} value={j.id}>
              {j.nombre} ({j.usuario})
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <Button type="submit" className="h-12" disabled={!elegido || enviando}>
        Asignar
      </Button>
    </form>
  )
}
