"use client"

import { useState } from "react"
import { Button } from "@/shared/ui/button"
import { Label } from "@/shared/ui/label"
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select"
import type { Jurado } from "../model/jurado"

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
    return <p className="text-muted-foreground text-sm">Todos los jurados están asignados.</p>
  return (
    <form
      className="flex flex-wrap items-end gap-2"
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
      <div className="grid gap-1.5">
        <Label htmlFor="jurado-por-asignar">Jurado</Label>
        <NativeSelect id="jurado-por-asignar" value={elegido} onChange={(e) => setElegido(e.target.value)}>
          <NativeSelectOption value="">Elige un jurado</NativeSelectOption>
          {disponibles.map((j) => (
            <NativeSelectOption key={j.id} value={j.id}>
              {j.nombre} ({j.usuario})
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <Button type="submit" disabled={!elegido || enviando}>
        Asignar
      </Button>
    </form>
  )
}
