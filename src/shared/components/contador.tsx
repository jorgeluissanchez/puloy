/** Cifra pequeña junto a una pestaña o título. */
export function Contador({ valor }: { valor: number | undefined }) {
  if (valor === undefined) return null
  return (
    <span className="inline-grid h-6 min-w-6 place-items-center rounded-full bg-(--contador-fondo,#0D2436) px-1.5 text-xs font-bold text-(--contador-texto,#FFFFFF) tabular-nums ring-2 ring-[#0D2436]">
      {valor}
    </span>
  )
}
