/** Cifra pequeña junto a una pestaña o título. */
export function Contador({ valor }: { valor: number | undefined }) {
  if (valor === undefined) return null
  return (
    <span className="bg-muted text-muted-foreground ml-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums">
      {valor}
    </span>
  )
}
