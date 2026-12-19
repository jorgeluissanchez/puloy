"use client"

import { useState } from "react"
import { BotonMenuPuntos } from "@/shared/components/boton-menu-puntos"
import { CapaAfiche } from "@/shared/components/capa-afiche"
import { FichasProgreso } from "@/shared/components/fichas-progreso"
import { ItemTinta, MenuTinta, SeparadorTinta } from "@/shared/components/menu-tinta"
import { SelloIniciales, tintaDe } from "@/shared/components/sello-iniciales"
import { TrazoChulito } from "@/shared/components/trazos"
import { formatearMomento } from "@/shared/lib/fechas"
import { cn } from "@/shared/lib/utils"
import type { EstadoJurado, FichaJurado } from "../model/ficha-jurado"
import { CredencialTinta } from "./credencial-tinta"

const ESTADOS: Record<EstadoJurado, { texto: string; clase: string; giro: string }> = {
  "sin-asignar": { texto: "Sin noche", clase: "bg-white text-institucional", giro: "-rotate-3" },
  asignado: { texto: "Por empezar", clase: "bg-white text-institucional", giro: "-rotate-6" },
  calificando: { texto: "Calificando", clase: "bg-[#01B1EE] text-institucional", giro: "rotate-3" },
  termino: { texto: "¡Terminó!", clase: "bg-[#01A934] text-institucional", giro: "-rotate-4" },
}

interface Props {
  ficha: FichaJurado
  eventosLibres: ReadonlyArray<{ id: string; nombre: string }>
  onVerDetalle: () => void
  onAsignar: (eventoId: string) => void
  onNuevaContrasena: () => void
}

function SelloEstado({ estado }: { estado: EstadoJurado }) {
  const e = ESTADOS[estado]
  return (
    <span
      className={cn(
        "relative inline-flex w-fit items-center gap-1 rounded-lg border-[2.5px] border-[#0D2436] px-2.5 py-0.5 text-sm font-black shadow-[2px_2px_0_#0D2436]",
        e.clase,
        e.giro,
      )}
    >
      {estado === "termino" ? <TrazoChulito className="size-4" /> : null}
      {estado === "calificando" ? <IconoLapiz /> : null}
      {estado === "asignado" ? <IconoReloj className="size-4" /> : null}
      {e.texto}
      {estado === "termino" ? <CapaAfiche id="mariposa-05" className="absolute -top-5 -right-6 w-8 rotate-12" /> : null}
    </span>
  )
}

function IconoReloj({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-5 shrink-0", className)}>
      <path
        d="M12.2 3.6c4.7 0 8.4 3.8 8.3 8.5-.1 4.5-3.9 8.2-8.5 8.1-4.6-.1-8.2-3.8-8.1-8.4.1-4.6 3.7-8.2 8.3-8.2ZM12 7.4c-.2 1.8-.1 3.6.1 5.2 1.4.7 2.8 1.5 4 2.4"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconoLapiz() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 shrink-0">
      <path
        d="M4.5 19.6 5.3 15 15.8 4.4c1-1 2.6-1 3.6.1.9 1 .9 2.5-.1 3.4L8.8 18.5l-4.3 1.1Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconoCopiar({ copiado }: { copiado: boolean }) {
  return copiado ? (
    <TrazoChulito className="size-4" />
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 shrink-0">
      <path
        d="M8.6 8.4c3.8-.3 7.6-.3 11.4.1.3 3.8.3 7.6-.1 11.4-3.8.3-7.6.3-11.3 0-.3-3.9-.3-7.7 0-11.5ZM5.6 15.4c-.8-.1-1.4-.2-1.6-.4-.3-3.6-.3-7.3 0-10.8 3.5-.4 7-.4 10.6-.1.3.3.3.9.4 1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** El jurado como gafete colgado: cinta de su color, sello de iniciales, usuario para copiar y cómo va. */
export function TarjetaJurado({ ficha, eventosLibres, onVerDetalle, onAsignar, onNuevaContrasena }: Props) {
  const [copiado, setCopiado] = useState(false)
  const tinta = tintaDe(ficha.nombre)
  return (
    <CredencialTinta semilla={ficha.id} color={tinta.fondo} etiqueta={ficha.nombre}>
      <div className="absolute top-11 right-5">
        <MenuTinta disparador={<BotonMenuPuntos aria-label={`Acciones de ${ficha.nombre}`} />}>
          <ItemTinta icono="ver" onClick={onVerDetalle}>
            Ver detalle
          </ItemTinta>
          {eventosLibres.map((e) => (
            <ItemTinta key={e.id} icono="asignar" onClick={() => onAsignar(e.id)}>
              Asignar a {e.nombre}
            </ItemTinta>
          ))}
          <SeparadorTinta />
          <ItemTinta icono="llave" onClick={onNuevaContrasena}>
            Generar nueva contraseña
          </ItemTinta>
        </MenuTinta>
      </div>
      <div className="flex items-center gap-4 pr-8">
        <SelloIniciales nombre={ficha.nombre} className="size-20 shrink-0 -rotate-6" />
        <div className="grid min-w-0 gap-2">
          <h3 className="font-titulo text-institucional text-2xl leading-tight break-words">{ficha.nombre}</h3>
          <button
            type="button"
            className="text-institucional inline-flex min-h-9 w-fit cursor-pointer items-center gap-1.5 rounded-md border-2 border-[#0D2436] bg-white px-2 font-mono text-sm font-semibold shadow-[2px_2px_0_#0D2436] active:translate-x-px active:translate-y-px active:shadow-none"
            aria-label={`Copiar usuario ${ficha.usuario}`}
            onClick={async () => {
              await navigator.clipboard.writeText(ficha.usuario)
              setCopiado(true)
            }}
          >
            {ficha.usuario}
            <IconoCopiar copiado={copiado} />
          </button>
        </div>
      </div>
      <SelloEstado estado={ficha.estado} />
      {ficha.eventos.length > 0 ? (
        <div className="grid gap-2">
          <p className="text-institucional text-base font-semibold">{ficha.eventos.map((e) => e.nombre).join(", ")}</p>
          <FichasProgreso
            hechas={ficha.enviadas}
            total={ficha.total}
            unidad={`agrupaciones calificadas por ${ficha.nombre}`}
            relleno={tinta.fondo}
          />
          <p className="text-institucional flex items-center gap-1.5 text-sm">
            <IconoReloj className="size-4" />
            {ficha.ultima ? `Última calificación: ${formatearMomento(ficha.ultima)}` : "Aún no califica, ¡ya llegará!"}
          </p>
        </div>
      ) : (
        <p className="text-institucional text-base">Todavía no tiene noche asignada.</p>
      )}
    </CredencialTinta>
  )
}

/** Tarjeta para crear: contorno de tinta que se redibuja al pasar y un sello «+». */
export function TarjetaCrearJurado({ onCrear }: { onCrear: () => void }) {
  return (
    <button
      type="button"
      onClick={onCrear}
      className="group/crear text-institucional relative isolate grid min-h-64 w-full cursor-pointer place-content-center justify-items-center gap-3 p-6 text-center"
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 -z-10 size-full">
        <path
          d="M4 6C30 3 70 4.5 96 3.5c1.5 30 1 60-1 92-30 1.5-62 1-91-1C2.5 66 3 36 4 6Z"
          fill="#FFFFFF"
          stroke="#0D2436"
          strokeWidth={2.8}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="borde-redibuja"
        />
      </svg>
      <span className="grid size-16 place-items-center rounded-full border-[2.5px] border-[#0D2436] bg-[#FFC603] shadow-[3px_3px_0_#0D2436] transition-transform duration-300 group-hover/crear:-rotate-12 motion-reduce:transition-none">
        <svg viewBox="0 0 24 24" aria-hidden className="size-8">
          <path
            d="M12.2 4.6c-.2 5-.1 10 .1 14.8M4.8 12.1c4.8-.3 9.6-.2 14.4.1"
            fill="none"
            stroke="#E10600"
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="font-titulo text-h3">Crear jurado</span>
      <span aria-hidden className="text-base">
        Otra silla en la mesa
      </span>
    </button>
  )
}
