/** Barra de avance nativa (<progress>) con los colores de marca. */
export function BarraAvance({ valor, maximo, etiqueta }: { valor: number; maximo: number; etiqueta: string }) {
  return (
    <progress
      aria-label={etiqueta}
      value={valor}
      max={Math.max(maximo, 1)}
      className="[&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-sostenibilidad [&::-moz-progress-bar]:bg-sostenibilidad h-3 w-full overflow-hidden rounded-full [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:rounded-full"
    />
  )
}
