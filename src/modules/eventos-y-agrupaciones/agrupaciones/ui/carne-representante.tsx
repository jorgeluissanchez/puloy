"use client"

import { toast } from "sonner"
import { MarcoTinta } from "@/shared/components/marco-tinta"
import { SelloIniciales } from "@/shared/components/sello-iniciales"
import type { Representante } from "../model/agrupacion"

/** «3001234567» → «300 123 4567»; deja intacto lo que no sea un celular de 10 dígitos. */
export function formatearTelefono(tel: string) {
  const d = tel.replace(/\D/g, "")
  return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : tel
}

const ICONOS = {
  correo:
    "M3.5 6.2c5.6-.5 11.3-.5 17 .1.3 4 .2 8-.2 12-5.4.4-10.9.4-16.4-.1-.5-4-.6-8-.4-12Z M4 7c2.6 2.4 5.3 4.4 8 6.2 2.8-1.9 5.4-3.9 8-6.4",
  telefono:
    "M6.6 3.6c1.3-.4 2.4.2 2.9 1.4l1.2 2.8c.4 1-.1 2-1 2.6l-1.4.8c1 2.4 2.8 4.3 5.2 5.5l.9-1.4c.6-.9 1.7-1.3 2.7-.9l2.8 1.2c1.2.5 1.7 1.7 1.3 2.9-.7 2-2.6 3.1-4.7 2.7C10 19.7 4.6 14.2 3.7 8.2c-.3-2.1.9-4 2.9-4.6Z",
  copiar:
    "M8.5 8.3c3.8-.3 7.6-.3 11.4.1.3 3.8.3 7.6-.1 11.4-3.8.3-7.6.3-11.4-.1-.3-3.8-.3-7.6.1-11.4Z M15.5 5.2c-.1-.6-.2-1.1-.3-1.6-3.8-.3-7.6-.3-11.4.1-.3 3.8-.3 7.6.1 11.4l1.6.2",
}

function Icono({ d, color }: { d: string; color: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-6 shrink-0"
    >
      <path d={d} />
    </svg>
  )
}

function Contacto({
  tipo,
  valor,
  href,
  color,
}: {
  tipo: "correo" | "telefono"
  valor: string
  href: string
  color: string
}) {
  const etiqueta = tipo === "correo" ? "correo" : "teléfono"
  return (
    <li className="flex items-center gap-1">
      <a
        href={href}
        className="foco-tinta flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-xl px-2 text-base font-semibold text-[#0D2436] hover:underline hover:decoration-[#FFC603] hover:decoration-4"
      >
        <Icono d={ICONOS[tipo]} color={color} />
        <span className="min-w-0 tabular-nums [overflow-wrap:anywhere]">{valor}</span>
      </a>
      <button
        type="button"
        aria-label={`Copiar ${etiqueta}`}
        onClick={() => {
          void navigator.clipboard?.writeText(valor).then(() => toast.success("Copiado"))
        }}
        className="foco-tinta grid size-12 shrink-0 place-items-center rounded-full hover:bg-[#01B1EE]/20"
      >
        <Icono d={ICONOS.copiar} color="#0D2436" />
      </button>
    </li>
  )
}

/** Carné del representante: sello con iniciales, nombre en display y contacto que se toca o se copia. */
export function CarneRepresentante({
  representante,
  onAgregar,
}: {
  representante: Representante | null
  onAgregar: () => void
}) {
  return (
    <MarcoTinta
      as="section"
      semilla="carne-representante"
      aria-labelledby="titulo-representante"
      amplitud={0.4}
      altoEstimado={260}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4"
    >
      <span
        aria-hidden
        className="absolute top-0 left-1/2 h-3 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#01B1EE] ring-2 ring-[#0D2436]"
      />
      <h2 id="titulo-representante" className="text-h3">
        Representante
      </h2>
      {representante ? (
        <>
          <div className="flex items-center gap-3">
            <SelloIniciales nombre={representante.nombre} className="size-16" />
            <p className="font-titulo text-h3 min-w-0 break-words">{representante.nombre}</p>
          </div>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">
            {representante.correo ? (
              <Contacto
                tipo="correo"
                valor={representante.correo}
                href={`mailto:${representante.correo}`}
                color="#E10600"
              />
            ) : null}
            {representante.telefono ? (
              <Contacto
                tipo="telefono"
                valor={formatearTelefono(representante.telefono)}
                href={`tel:${representante.telefono.replace(/\s/g, "")}`}
                color="#01A934"
              />
            ) : null}
          </ul>
        </>
      ) : (
        <div className="grid justify-items-start gap-2">
          <p className="text-base">Sin representante registrado.</p>
          <button
            type="button"
            onClick={onAgregar}
            className="foco-tinta min-h-12 text-base font-bold text-[#0D2436] underline decoration-[#E10600] decoration-3 underline-offset-4"
          >
            Agregar representante
          </button>
        </div>
      )}
    </MarcoTinta>
  )
}
