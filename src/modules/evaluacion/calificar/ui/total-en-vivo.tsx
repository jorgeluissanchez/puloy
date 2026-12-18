export function TotalEnVivo({ total, completo }: { total: number; completo: boolean }) {
  return (
    <div className="bg-institucional flex items-baseline justify-between rounded-3xl px-5 py-4 text-white">
      <span className="text-sm">{completo ? "Puntaje total" : "Puntaje parcial"}</span>
      <output aria-live="polite" aria-label="Puntaje" className="font-titulo text-display tabular-nums">
        {total.toFixed(2)}
        <span className="font-sans text-base"> / 100</span>
      </output>
    </div>
  )
}
