import { Button } from "@/shared/ui/button"

interface Props<T extends string> {
  etiqueta: string
  opciones: ReadonlyArray<{ valor: T; texto: string }>
  valor: T
  onCambiar: (valor: T) => void
}

/** Conmutador de vista en cápsula (p. ej. «Por noche» / «Por categoría»). */
export function SelectorVista<T extends string>({ etiqueta, opciones, valor, onCambiar }: Props<T>) {
  return (
    <fieldset className="bg-muted flex w-fit gap-1 rounded-full p-1">
      <legend className="sr-only">{etiqueta}</legend>
      {opciones.map((opcion) => (
        <Button
          key={opcion.valor}
          size="sm"
          variant={valor === opcion.valor ? "default" : "ghost"}
          aria-pressed={valor === opcion.valor}
          onClick={() => onCambiar(opcion.valor)}
          className="rounded-full"
        >
          {opcion.texto}
        </Button>
      ))}
    </fieldset>
  )
}
