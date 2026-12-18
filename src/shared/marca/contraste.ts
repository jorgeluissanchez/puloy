function canal(valor: number): number {
  const c = valor / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function luminancia(hex: string): number {
  const limpio = hex.replace("#", "")
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(limpio.slice(i, i + 2), 16))
  return 0.2126 * canal(r ?? 0) + 0.7152 * canal(g ?? 0) + 0.0722 * canal(b ?? 0)
}

/** Razón de contraste WCAG 2.x entre dos colores hex. */
export function razonDeContraste(a: string, b: string): number {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].toSorted((x, y) => y - x) as [number, number]
  return (claro + 0.05) / (oscuro + 0.05)
}
