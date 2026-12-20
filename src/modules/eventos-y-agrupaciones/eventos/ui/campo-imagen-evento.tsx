"use client"

import { useStore } from "@tanstack/react-form"
import Image from "next/image"
import { useId, useRef, useState } from "react"
import { BotonContorno } from "@/shared/components/boton-contorno"
import { useFieldContext } from "@/shared/forms"
import { generarPlaca } from "@/shared/lib/trazos-placa"
import { cn } from "@/shared/lib/utils"
import {
  FORMATO_IMAGEN_EVENTO,
  problemaDeImagen,
  TIPOS_IMAGEN_EVENTO,
  type ImagenFormulario,
} from "../model/imagen-evento"
import { comprimirImagen } from "./comprimir-imagen"

const NOCHE = "#0D2436"

/** «Imagen del evento»: zona para soltar o elegir, vista previa con el recorte de la boleta, Cambiar y Quitar. */
export function CampoImagenEvento() {
  const campo = useFieldContext<ImagenFormulario>()
  const enviando = useStore(campo.form.store, (e) => e.isSubmitting)
  const [problema, setProblema] = useState<string | null>(null)
  const [preparando, setPreparando] = useState(false)
  const [encima, setEncima] = useState(false)
  const entrada = useRef<HTMLInputElement>(null)
  const id = useId()
  const placa = generarPlaca(`imagen-${id}`)
  const clip = `recorte-${id.replace(/[^a-z0-9-]/gi, "")}`
  const valor = campo.state.value
  const subiendo = enviando && !!valor?.archivo
  const ocupado = subiendo || preparando

  async function elegir(archivo: File | undefined) {
    if (!archivo) return
    const motivo = problemaDeImagen(archivo)
    setProblema(motivo)
    if (motivo) return
    setPreparando(true)
    const lista = await comprimirImagen(archivo)
    setPreparando(false)
    if (valor?.archivo) URL.revokeObjectURL(valor.url)
    campo.handleChange({ url: URL.createObjectURL(lista), archivo: lista })
  }

  const abrir = () => entrada.current?.click()
  const textoOcupado = subiendo ? "Subiendo…" : "Preparando…"

  return (
    <div className="grid gap-1.5">
      <label htmlFor={`${id}-archivo`} className="text-institucional text-lg leading-tight font-semibold">
        Imagen del evento (opcional)
      </label>
      <input
        ref={entrada}
        id={`${id}-archivo`}
        type="file"
        accept={TIPOS_IMAGEN_EVENTO.join(",")}
        className="sr-only"
        disabled={ocupado}
        aria-describedby={`${id}-ayuda`}
        onChange={(evento) => {
          void elegir(evento.target.files?.[0])
          evento.target.value = ""
        }}
      />
      {valor ? (
        <div className="grid gap-3">
          <div className="relative isolate aspect-[16/10] w-full">
            <svg aria-hidden className="absolute size-0">
              <defs>
                <clipPath id={clip} clipPathUnits="objectBoundingBox">
                  <path d={placa.silueta} transform="scale(0.01)" />
                </clipPath>
              </defs>
            </svg>
            <div className="absolute inset-0 -z-10 bg-[#0D2436]" style={{ clipPath: `url(#${clip})` }}>
              <Image
                src={valor.url}
                alt="Vista previa de la imagen del evento"
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden
              className="pointer-events-none absolute inset-0 size-full overflow-visible"
            >
              <path
                d={placa.silueta}
                fill="none"
                stroke={NOCHE}
                strokeWidth={placa.grosor + 0.6}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
          <div className="flex flex-wrap gap-3">
            <BotonContorno onClick={abrir} disabled={ocupado}>
              {ocupado ? textoOcupado : "Cambiar"}
            </BotonContorno>
            <BotonContorno
              peligro
              disabled={ocupado}
              onClick={() => {
                if (valor.archivo) URL.revokeObjectURL(valor.url)
                setProblema(null)
                campo.handleChange(null)
              }}
            >
              Quitar
            </BotonContorno>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={abrir}
          disabled={ocupado}
          onDragOver={(evento) => {
            evento.preventDefault()
            setEncima(true)
          }}
          onDragLeave={() => setEncima(false)}
          onDrop={(evento) => {
            evento.preventDefault()
            setEncima(false)
            void elegir(evento.dataTransfer.files?.[0])
          }}
          className={cn(
            "relative isolate grid min-h-36 place-items-center gap-1 px-6 py-6 text-center text-[#0D2436] outline-none focus-visible:[&>svg_path]:stroke-[#E10600] disabled:cursor-not-allowed",
            encima && "bg-[#FFC603]/30",
          )}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible"
          >
            <path
              d={placa.silueta}
              fill="none"
              stroke={NOCHE}
              strokeWidth={placa.grosor}
              strokeDasharray="6 5"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <svg viewBox="0 0 24 24" aria-hidden className="size-8">
            <path
              d="M4.2 6.4c5.3-.5 10.4-.4 15.6.1.4 3.9.3 7.6-.2 11.5-5 .4-10.1.4-15.2-.1-.5-3.8-.5-7.7-.2-11.5Z M7.5 15.5l3.4-3.6 2.4 2.3 1.7-1.6 2.6 2.9 M9.2 9.6h.1"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-lg font-bold">{ocupado ? textoOcupado : "Suelta la imagen o elígela"}</span>
        </button>
      )}
      <p id={`${id}-ayuda`} className={cn("text-base", problema && "font-titulo text-tradicion tracking-wide")}>
        {problema ?? `${FORMATO_IMAGEN_EVENTO}. Se ve en la tarjeta del evento.`}
      </p>
    </div>
  )
}
