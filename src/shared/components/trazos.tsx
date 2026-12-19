import { cn } from "@/shared/lib/utils"

/** Trazos de rotulador dibujados a mano (paths propios). Heredan `currentColor` para los estados. */
const SUBRAYADOS = {
  alto: "M2 8.5C30 5.2 52 10.8 84 7.6S141 4.4 170 8.2 228 10.6 251 6.9 286 6.2 298 8.8",
  bajo: "M3 6.8C36 9.6 61 4.6 97 7.4S152 10.2 188 6.6 241 4.8 266 8.4 291 9.2 297 6.4",
}

export function TrazoSubrayado({
  className,
  variante = "alto",
}: {
  className?: string
  variante?: keyof typeof SUBRAYADOS
}) {
  return (
    <svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden className={cn("h-3.5 w-full", className)}>
      <path
        pathLength={1}
        d={SUBRAYADOS[variante]}
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function TrazoGarabato({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 20" preserveAspectRatio="none" aria-hidden className={cn("h-4 w-24", className)}>
      <path
        d="M3 12c8-9 13 9 21 0s13-9 20 0 12 8 20-1 14-8 21 1 12 7 19-2 9-3 13 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function TrazoChulito({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-5", className)}>
      <path
        pathLength={1}
        d="M3.5 13.2c2.3 1.6 3.9 3.4 5.4 5.6 3-5.6 6.6-10 11.6-13.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Contorno irregular de píldora (como la de la fecha del afiche): se estira al tamaño del botón. */
export function TrazoPildora({ className, contorno = false }: { className?: string; contorno?: boolean }) {
  return (
    <svg
      viewBox="0 0 200 56"
      preserveAspectRatio="none"
      aria-hidden
      className={cn("absolute inset-0 size-full", className)}
    >
      <path
        d="M28 3.5C70 1.8 128 2.6 171 3.9c16 .6 26 10.8 25.6 24.6-.4 13.9-10.6 24.2-26.4 24.4-44 .8-96 .9-142 .2C12.6 52.8 3.2 42.4 3.6 28 4 13.6 13 4.1 28 3.5Z"
        fill="currentColor"
        stroke={contorno ? "var(--color-institucional)" : "none"}
        strokeWidth={contorno ? 3 : 0}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function MariposaSello({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-6", className)}>
      <path
        d="M15.6 16.4C11 6.5 3.8 4.2 2.6 8.3c-1 3.6 4.2 7.6 9.4 8.4-4.8 1-7.4 5.4-5 7.6 2.6 2.3 6.8-1.3 8.6-7.9Z"
        fill="#F7C800"
      />
      <path
        d="M16.4 16.4C21 6.5 28.2 4.2 29.4 8.3c1 3.6-4.2 7.6-9.4 8.4 4.8 1 7.4 5.4 5 7.6-2.6 2.3-6.8-1.3-8.6-7.9Z"
        fill="#F7C800"
      />
      <path d="M16 10.5v13" stroke="#102335" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
