"use client"

import type { Route } from "next"
import { useState } from "react"
import { formatearNoche } from "@/shared/lib/fechas"
import { ChipPlaca } from "@/shared/components/chip-placa"
import { IconoCategoria, tintaCategoria } from "@/shared/components/icono-categoria"
import { cn } from "@/shared/lib/utils"
import type { AgrupacionAdmin } from "../model/agrupacion"
import { CarrilNoche } from "./carril-noche"

interface Props {
  agrupaciones: readonly AgrupacionAdmin[]
  totalJurados?: number
  enlace: (grupoId: string) => Route
  onEditar: (a: AgrupacionAdmin) => void
  onBorrar: (a: AgrupacionAdmin) => void
}

const CLASE_CHIP = "inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-4 text-sm font-semibold"

const dos = (n: number) => String(n).padStart(2, "0")

function ahoraLocal() {
  const d = new Date()
  return {
    fecha: `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`,
    hora: `${dos(d.getHours())}:${dos(d.getMinutes())}`,
  }
}

/** Programa de la noche: una calle por noche (Gantt en escritorio, línea vertical por pestañas en móvil). */
export function ListaAgrupacionesAdmin({ agrupaciones, totalJurados, enlace, onEditar, onBorrar }: Props) {
  const [filtro, setFiltro] = useState("")
  const [ahora] = useState(ahoraLocal)
  const categorias = [...new Map(agrupaciones.map((a) => [a.categoria.id, a.categoria.nombre])).entries()]
  const noches = [...new Set(agrupaciones.map((a) => a.noche))]
  const [nocheMovil, setNocheMovil] = useState(noches[0] ?? "")

  return (
    <div className="grid gap-5">
      {categorias.length > 1 ? (
        <fieldset className="sin-barra -mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 py-1">
          <legend className="sr-only">Categoría</legend>
          <ChipPlaca activo={filtro === ""} onClick={() => setFiltro("")} icono={<IconoCategoria nombre={null} />}>
            Todas
          </ChipPlaca>
          {categorias.map(([id, nombre]) => {
            const tinta = tintaCategoria(nombre)
            return (
              <ChipPlaca
                key={id}
                activo={filtro === id}
                onClick={() => setFiltro(filtro === id ? "" : id)}
                color={tinta.fondo}
                colorTexto={tinta.texto}
                icono={<IconoCategoria nombre={nombre} />}
              >
                {nombre}
              </ChipPlaca>
            )
          })}
        </fieldset>
      ) : null}
      {noches.length > 1 ? (
        <div className="flex gap-2 md:hidden">
          {noches.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={nocheMovil === n}
              onClick={() => setNocheMovil(n)}
              className={cn(
                CLASE_CHIP,
                "flex-1 justify-center first-letter:uppercase",
                nocheMovil === n ? "bg-institucional border-institucional text-white" : "border-[#102335]/15 bg-white",
              )}
            >
              {formatearNoche(n)}
            </button>
          ))}
        </div>
      ) : null}
      <div className="grid gap-8">
        {noches.map((noche) => (
          <CarrilNoche
            key={noche}
            noche={noche}
            agrupaciones={agrupaciones.filter((a) => a.noche === noche)}
            filtro={filtro}
            totalJurados={totalJurados}
            ahora={ahora}
            visibleEnMovil={noche === nocheMovil || noches.length === 1}
            enlace={enlace}
            onEditar={onEditar}
            onBorrar={onBorrar}
          />
        ))}
      </div>
    </div>
  )
}
