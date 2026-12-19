/** El enlace de navegación activo es el de prefijo más largo que contiene la ruta («/admin» no gana en «/admin/jurados»). */
export function enlaceActivo(ruta: string, hrefs: readonly string[]): string | undefined {
  return hrefs.filter((h) => ruta === h || ruta.startsWith(`${h}/`)).toSorted((a, b) => b.length - a.length)[0]
}
