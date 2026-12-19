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
    <div className="grid">
      <span className="text-muted-foreground text-xs font-medium">
        {calificados === criterios ? "Puntaje total" : `Puntaje parcial · ${calificados} de ${criterios}`}
      </span>
      <output aria-live="polite" aria-label="Puntaje" className="text-3xl leading-none font-black tabular-nums">
        {total.toFixed(2)}
        <span className="text-muted-foreground text-sm font-semibold"> / 100</span>
      </output>
    </div>
  )
}
