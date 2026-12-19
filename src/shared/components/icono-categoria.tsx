import type { ReactNode } from "react"
import type { EstiloTrama } from "@/shared/lib/trazos-placa"
import { AFICHE, ROJO_CON_TEXTO, type Tinta } from "@/shared/marca/afiche"
import { cn } from "@/shared/lib/utils"

type Clave = "salsa" | "tropical" | "vallenata" | "merengue" | "urbano" | "todas" | "generico"

const normalizar = (t: string) =>
  t
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()

export function claveCategoria(nombre: string | null): Clave {
  if (nombre === null) return "todas"
  const n = normalizar(nombre)
  if (n.includes("salsa")) return "salsa"
  if (n.includes("tropical") || n.includes("folclor")) return "tropical"
  if (n.includes("vallenat")) return "vallenata"
  if (n.includes("merengue")) return "merengue"
  if (n.includes("urban")) return "urbano"
  return "generico"
}

const TINTA_CATEGORIA: Record<Clave, Tinta> = {
  salsa: { fondo: ROJO_CON_TEXTO, texto: "#FFFFFF" },
  tropical: { fondo: AFICHE.amarillo, texto: AFICHE.noche },
  vallenata: { fondo: AFICHE.verde, texto: AFICHE.noche },
  merengue: { fondo: AFICHE.azul, texto: AFICHE.noche },
  urbano: { fondo: AFICHE.noche, texto: "#FFFFFF" },
  todas: { fondo: AFICHE.noche, texto: "#FFFFFF" },
  generico: { fondo: AFICHE.azul, texto: AFICHE.noche },
}

const TRAMA_CATEGORIA: Record<Clave, { estilo: EstiloTrama; color: string }> = {
  salsa: { estilo: "zigzag", color: "#FFC603" },
  tropical: { estilo: "rizos", color: "#FE0405" },
  vallenata: { estilo: "ondas", color: "#FFC603" },
  merengue: { estilo: "cruces", color: "#FFFFFF" },
  urbano: { estilo: "diagonales", color: "#01B1EE" },
  todas: { estilo: "diagonales", color: "#FFC603" },
  generico: { estilo: "cruces", color: "#FFFFFF" },
}

/** Trama de rotulador de una categoría: estilo propio y un tono vivo que contrasta con su fondo. */
export const tramaCategoria = (nombre: string | null) => TRAMA_CATEGORIA[claveCategoria(nombre)]

/** El color vivo de una categoría: el mismo en chips, íconos, tags, barras, collares y cuentas. */
export const tintaCategoria = (nombre: string | null) => TINTA_CATEGORIA[claveCategoria(nombre)]

// Trazos de rotulador (24 × 24, sin relleno), un poco torcidos a propósito, como el afiche.
const TRAZOS: Record<Clave, ReactNode> = {
  // Trompeta
  salsa: (
    <>
      <path d="M3 10.5c3 .2 6-.3 9.5-.1l4-3.4c.6 3.3.7 6.6.1 10l-4.2-3.3c-3.3.2-6.3-.1-9.3.2" />
      <path d="M7 10.4v-2.2M9.5 10.3V8.1M12 10.4V8.2" />
      <path d="M2.6 9.4c-.3 1.6-.2 3 .1 4.6" />
    </>
  ),
  // Maracas
  tropical: (
    <>
      <path d="M8.2 3.2c2.6-.4 4.4 1.8 3.9 4.3-.4 2.2-2.6 3.4-4.6 2.8C5.3 9.7 4.6 7 5.6 5.1c.5-1 1.4-1.7 2.6-1.9Z" />
      <path d="M9.6 10.5 7.4 20.6" />
      <path d="M17 6.4c2.3.1 3.6 2.4 2.8 4.5-.7 1.9-2.8 2.7-4.6 1.9-1.9-.9-2.3-3.3-1.2-5 .7-.9 1.8-1.5 3-1.4Z" />
      <path d="M16.6 13.1l.8 8" />
    </>
  ),
  // Acordeón
  vallenata: (
    <>
      <path d="M4 5.2c1.5-.3 2.6-.2 3.4.1l.2 13.6c-1 .3-2.2.3-3.5 0Z" />
      <path d="M16.6 5.1c1.2-.3 2.4-.3 3.5 0l-.1 13.7c-1.2.3-2.3.3-3.4 0Z" />
      <path
        className="fuelle"
        d="M7.5 6.2l2.2 1.7-2.1 1.8 2.2 1.8-2.1 1.8 2.2 1.8-2.2 1.8M16.5 6.2l-2.2 1.7 2.1 1.8-2.2 1.8 2.2 1.8-2.2 1.8 2.3 1.8"
      />
    </>
  ),
  // Güira
  merengue: (
    <>
      <path d="M5.8 4.5c1.9-.4 3.4-.3 4.7.2l-.3 12.4c-.1 1.9-1.3 3-2.4 3-1.2 0-2.3-1.1-2.3-3Z" />
      <path d="M6.6 7.4h2.9M6.5 9.9h3M6.6 12.4h2.9M6.5 14.9h2.9" />
      <path d="M13.5 8.2l5.6 5.3M14.2 11.3l3.4-3.1M14.2 14.6l3.4-3.2M16.1 6.2l1.8-1.9" />
    </>
  ),
  // Micrófono
  urbano: (
    <>
      <path d="M9.2 3.6c1.9-1 4.4-.4 5.4 1.6.9 1.7.3 3.9-1.2 5-1.6 1.2-3.9 1.1-5.2-.4-1.4-1.6-1.3-4.9 1-6.2Z" />
      <path d="M9.6 9.8 4.2 19.4c-.4.8.2 1.4 1 1L13 14.1" />
      <path d="M17.3 4.3c1.2 1 1.7 2.4 1.5 3.9M19.4 2.6c1.8 1.6 2.6 3.8 2.2 6" />
    </>
  ),
  // Estrella
  todas: <path d="M12 2.8l2.4 5.6 6 .4-4.6 4 1.6 6-5.3-3.3-5.3 3.4 1.5-6.1-4.6-3.9 6.1-.5Z" />,
  // Nota musical
  generico: (
    <>
      <path d="M9.4 17.2V5.1c3.4-.9 6.6-1.7 10-2.2v11.6" />
      <path d="M9.4 17.2c0 1.7-1.3 2.8-2.9 2.8s-2.6-1-2.5-2.3c.1-1.5 1.5-2.6 3-2.5 1.3 0 2.4.8 2.4 2ZM19.4 14.5c0 1.6-1.3 2.7-2.9 2.7-1.5 0-2.6-1-2.5-2.3.1-1.4 1.5-2.5 3-2.4 1.3 0 2.4.8 2.4 2Z" />
    </>
  ),
}

/** Ícono de una categoría (null = «Todas») con el trazo de rotulador del afiche. Hereda el color (`currentColor`). */
export function IconoCategoria({ nombre, className }: { nombre: string | null; className?: string }) {
  const clave = claveCategoria(nombre)
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      data-icono={clave}
      className={cn("icono-categoria size-5 shrink-0", className)}
    >
      {TRAZOS[clave]}
    </svg>
  )
}
