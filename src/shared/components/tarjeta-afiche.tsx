import type { Route } from "next"
import Image, { type StaticImageData } from "next/image"
import { ViewTransition, type ReactNode } from "react"
import fotoOrquesta from "../../../public/fotos/orquesta-en-tarima.jpg"
import { generarPlaca } from "@/shared/lib/trazos-placa"
import { cn } from "@/shared/lib/utils"
import { CapaAfiche } from "./capa-afiche"
import { EnlacePrecargado, type ConsultaPrecargable } from "./enlace-precargado"

const NOCHE = "#0D2436"
/** Encuadres de la foto por defecto: cada evento sin foto propia la usa con otro recorte. */
const ENCUADRES = ["55% 40%", "22% 40%", "80% 35%", "50% 70%"]

interface Props {
  id: string
  nombre: string
  fecha: string
  href: Route
  /** Datos de la pantalla destino, para abrirla ya cargada. */
  consultas?: () => readonly ConsultaPrecargable[]
  abierta: boolean
  lugar?: string
  accion?: ReactNode
  destacada?: boolean
  /** Foto propia del evento; sin ella se usa la de la orquesta en tarima con el encuadre `variante`. */
  imagen?: { src: StaticImageData | string; alt: string; posicion?: string }
  variante?: number
  /** Desde md, más alta: el evento abierto o el próximo en la grilla de mampostería. */
  alta?: boolean
}

function IconoLugar() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5 shrink-0">
      <path
        d="M12.1 21c-3.4-4-6.2-7.6-6.1-11.1.1-3.5 2.8-6 6.1-6 3.3.1 6 2.6 5.9 6.1-.1 3.5-2.6 7-5.9 11ZM12 12.4c1.4 0 2.4-1.1 2.4-2.4S13.3 7.6 12 7.7c-1.3 0-2.3 1-2.3 2.3 0 1.4 1 2.4 2.3 2.4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Boleta de carnaval: la foto a todo color dentro del contorno de tinta, cinta sólida con el nombre y sellos. */
export function TarjetaAfiche({
  id,
  nombre,
  fecha,
  href,
  consultas,
  abierta,
  lugar,
  accion,
  destacada = false,
  imagen,
  variante = 0,
  alta = false,
}: Props) {
  const placa = generarPlaca(`boleta-${id}`)
  const clip = `boleta-${id.replace(/[^a-z0-9-]/gi, "")}`
  const foto = imagen ?? { src: fotoOrquesta, alt: "Orquesta cantando en tarima durante el carnaval" }
  const posicion = imagen?.posicion ?? ENCUADRES[variante % ENCUADRES.length]
  return (
    <article
      className={cn(
        "boleta group relative isolate grid cursor-pointer has-[a:focus-visible]:outline-[3px] has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-[#0D2436]",
        destacada ? "min-h-[30rem] md:min-h-[26rem]" : "min-h-[26rem] md:min-h-72",
        alta && "md:min-h-[26rem]",
      )}
    >
      <EnlacePrecargado
        href={href}
        consultas={consultas}
        tabIndex={-1}
        aria-hidden
        className="absolute inset-0 z-[4]"
      />
      <svg aria-hidden className="absolute size-0">
        <defs>
          <clipPath id={clip} clipPathUnits="objectBoundingBox">
            <path d={placa.silueta} transform="scale(0.01)" />
          </clipPath>
        </defs>
      </svg>
      <div className="absolute inset-0 -z-20 bg-[#0D2436]" style={{ clipPath: `url(#${clip})` }}>
        <Image
          src={foto.src}
          alt={foto.alt}
          fill
          sizes="(min-width: 1900px) 30vw, (min-width: 768px) 45vw, 100vw"
          placeholder={typeof foto.src === "string" ? "empty" : "blur"}
          unoptimized={typeof foto.src === "string"}
          className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
          style={{ objectPosition: posicion }}
          priority={variante === 0}
        />
      </div>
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
          strokeWidth={placa.grosor + 0.6}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <CapaAfiche
        id="mariposa-05"
        className="boleta-mariposa pointer-events-none absolute -top-7 -right-5 z-10 w-14 rotate-12"
      />

      <span className="absolute top-6 left-8 -rotate-3">
        <span className="relative grid place-items-center rounded-md border-[2.5px] border-[#0D2436] bg-[#FFC603] px-3 py-1.5 shadow-[3px_3px_0_#0D2436]">
          <span aria-hidden className="absolute inset-1 rounded-sm border border-dashed border-[#0D2436]/60" />
          <span className="font-titulo text-institucional relative text-2xl leading-none tracking-wide uppercase">
            {fecha}
          </span>
        </span>
      </span>
      <span
        className={cn(
          "absolute top-7 right-12 rotate-6 rounded-lg border-[2.5px] border-[#0D2436] px-3 py-1 text-sm font-black shadow-[2px_2px_0_#0D2436]",
          abierta ? "bg-[#01A934] text-[#0D2436]" : "bg-[#E10600] text-white",
        )}
      >
        {abierta ? "Abierta" : "Cerrada"}
      </span>

      {/* Toda la boleta navega con el enlace de fondo (z-4); el título queda encima como enlace accesible. */}
      <div className="mx-4 mb-4 grid self-end text-white">
        <span aria-hidden data-cinta className="relative col-start-1 row-start-1">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
            className="absolute inset-0 size-full -rotate-1"
          >
            <path
              d="M1.5 9C25 3 60 6 98.5 2.5 99.5 35 98.6 68 97.6 97 64 99 30 98.4 2.4 96.6 0.8 68 1 38 1.5 9Z"
              fill={abierta ? "#E10600" : NOCHE}
              stroke={NOCHE}
              strokeWidth={2.6}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </span>
        <div className="relative z-[5] col-start-1 row-start-1 grid gap-2 px-5 pt-4 pb-5">
          <ViewTransition name={`evento-${id}`} share="morph" default="none">
            <EnlacePrecargado
              href={href}
              consultas={consultas}
              className={cn(
                "font-titulo leading-none text-balance outline-none",
                destacada ? "text-3xl leading-[1.05] md:text-5xl" : "text-3xl md:text-4xl",
              )}
            >
              {nombre}
            </EnlacePrecargado>
          </ViewTransition>
          {lugar || accion ? (
            <div className="flex flex-wrap items-end justify-between gap-3">
              {lugar ? (
                <span className="flex items-center gap-1.5 text-base font-semibold">
                  <IconoLugar />
                  {lugar}
                </span>
              ) : (
                <span />
              )}
              {accion ? <div className="relative z-10 shrink-0">{accion}</div> : null}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  )
}
