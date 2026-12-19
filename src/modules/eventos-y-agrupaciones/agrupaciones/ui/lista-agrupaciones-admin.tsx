"use client"

import Link from "next/link"
import type { Route } from "next"
import { MoreHorizontal } from "lucide-react"
import { useState } from "react"
import { MarcaCategoria } from "@/shared/components/marca-categoria"
import { formatearNoche } from "@/shared/lib/fechas"
import { plural } from "@/shared/lib/plural"
import { cn } from "@/shared/lib/utils"
import { Button } from "@/shared/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu"
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select"
import { puedeBorrarAgrupacion, type AgrupacionAdmin } from "../model/agrupacion"

interface Props {
  agrupaciones: readonly AgrupacionAdmin[]
  totalJurados?: number
  enlace: (grupoId: string) => Route
  onEditar: (a: AgrupacionAdmin) => void
  onBorrar: (a: AgrupacionAdmin) => void
}

const textoConteo = (a: AgrupacionAdmin, total: number | undefined) =>
  total === undefined ? plural(a.calificaciones, "calificación", "calificaciones") : `${a.calificaciones} de ${total}`

/** Programa de la noche: lista compacta de una línea por agrupación; en escritorio las dos noches lado a lado. */
export function ListaAgrupacionesAdmin({ agrupaciones, totalJurados, enlace, onEditar, onBorrar }: Props) {
  const [filtro, setFiltro] = useState("")
  const categorias = [...new Map(agrupaciones.map((a) => [a.categoria.id, a.categoria.nombre])).entries()]
  const indice = (id: string) => categorias.findIndex(([c]) => c === id)
  const visibles = filtro ? agrupaciones.filter((a) => a.categoria.id === filtro) : agrupaciones
  const noches = [...new Set(agrupaciones.map((a) => a.noche))]

  return (
    <div className="grid gap-4">
      {categorias.length > 1 ? (
        <label className="flex items-center gap-2 text-sm font-medium">
          Categoría
          <NativeSelect value={filtro} onChange={(e) => setFiltro(e.target.value)} className="w-56">
            <NativeSelectOption value="">Todas</NativeSelectOption>
            {categorias.map(([id, nombre]) => (
              <NativeSelectOption key={id} value={id}>
                {nombre}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
      ) : null}
      <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
        {noches.map((noche) => {
          const delaNoche = visibles.filter((a) => a.noche === noche)
          return (
            <section
              key={noche}
              aria-label={formatearNoche(noche)}
              className="bg-card overflow-hidden rounded-xl border"
            >
              <h3 className="bg-muted/50 flex items-baseline justify-between gap-2 border-b px-4 py-2.5 text-base font-semibold">
                <span className="first-letter:uppercase">{formatearNoche(noche)}</span>
                <span className="text-muted-foreground text-sm font-normal">
                  {plural(delaNoche.length, "agrupación", "agrupaciones")}
                </span>
              </h3>
              {delaNoche.length === 0 ? (
                <p className="text-muted-foreground px-4 py-3 text-sm">Ninguna de esta categoría esta noche.</p>
              ) : (
                <ol className="divide-y">
                  {delaNoche.map((a) => (
                    <Fila
                      key={a.id}
                      agrupacion={a}
                      indiceCategoria={indice(a.categoria.id)}
                      conteo={textoConteo(a, totalJurados)}
                      href={enlace(a.id)}
                      onEditar={onEditar}
                      onBorrar={onBorrar}
                    />
                  ))}
                </ol>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}

interface PropsFila {
  agrupacion: AgrupacionAdmin
  indiceCategoria: number
  conteo: string
  href: Route
  onEditar: (a: AgrupacionAdmin) => void
  onBorrar: (a: AgrupacionAdmin) => void
}

function Fila({ agrupacion: a, indiceCategoria, conteo, href, onEditar, onBorrar }: PropsFila) {
  const borrable = puedeBorrarAgrupacion(a)
  return (
    <li className="hover:bg-muted/40 relative grid min-h-12 grid-cols-[2rem_minmax(0,1fr)_auto_auto] items-center gap-x-3 px-4 py-2">
      <span className="text-muted-foreground font-mono text-sm font-bold tabular-nums">
        {String(a.orden).padStart(2, "0")}
      </span>
      <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5">
        {/* El enlace cubre toda la fila: «Ver detalle» es tocar la fila. */}
        <Link
          href={href}
          className={cn(
            "focus-visible:after:ring-ring/60 min-w-0 truncate font-medium after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-3",
            a.descalificada && "text-muted-foreground line-through",
          )}
        >
          {a.nombre}
        </Link>
        <MarcaCategoria
          nombre={a.categoria.nombre}
          indice={indiceCategoria}
          className="text-muted-foreground shrink-0"
        />
      </span>
      <span className="text-muted-foreground text-right text-sm whitespace-nowrap tabular-nums">
        {a.descalificada ? "Descalificada" : conteo}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="relative z-10 size-9"
              aria-label={`Acciones de ${a.nombre}`}
            />
          }
        >
          <MoreHorizontal aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          <DropdownMenuItem onClick={() => onEditar(a)}>Editar</DropdownMenuItem>
          <DropdownMenuItem variant="destructive" disabled={!borrable} onClick={() => onBorrar(a)}>
            <span className="grid">
              Borrar
              {borrable ? null : <span className="text-muted-foreground text-xs">Tiene calificaciones</span>}
            </span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  )
}
