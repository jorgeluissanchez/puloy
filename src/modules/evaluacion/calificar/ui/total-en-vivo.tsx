/** Puntaje en un sello amarillo que rebota al cambiar. */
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
    <div className="flex items-center gap-3">
      <output
        key={total.toFixed(2)}
        aria-live="polite"
        aria-label="Puntaje"
        className="font-titulo animate-brotar grid size-16 shrink-0 -rotate-6 place-items-center rounded-full border-[3px] border-[#0D2436] bg-[#FFC603] text-xl leading-none text-[#0D2436] tabular-nums shadow-[3px_3px_0_#01B1EE] md:size-[4.5rem] md:text-2xl"
      >
        {total.toFixed(2)}
      </output>
      <span className="grid text-base leading-tight font-bold text-white">
        <span>{calificados === criterios ? "Puntaje total" : "Puntaje parcial"}</span>
        <span className="text-[#FFC603]">
          {calificados} de {criterios} · sobre 100
        </span>
      </span>
    </div>
  )
}
