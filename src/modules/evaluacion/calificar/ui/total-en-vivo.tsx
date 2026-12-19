export function TotalEnVivo({
  total,
  calificados,
  criterios,
}: {
  total: number
  calificados: number
  criterios: number
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 sm:grid sm:gap-0">
      <span className="text-muted-foreground text-sm font-medium">
        {calificados === criterios ? "Puntaje total" : `Puntaje parcial · ${calificados} de ${criterios}`}
      </span>
      <output
        aria-live="polite"
        aria-label="Puntaje"
        className="text-[1.75rem] leading-none font-black tabular-nums sm:text-3xl"
      >
        {total.toFixed(2)}
        <span className="text-muted-foreground text-sm font-semibold"> / 100</span>
      </output>
    </div>
  )
}
