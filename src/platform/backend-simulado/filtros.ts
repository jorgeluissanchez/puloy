type Fila = Record<string, unknown>
type Predicado = (fila: Fila) => boolean

const RESERVADAS = new Set(["select", "order", "limit", "offset", "on_conflict", "columns"])

const texto = (valor: unknown) => (valor === null || valor === undefined ? null : String(valor))

function predicado(columna: string, expresion: string): Predicado {
  const negado = expresion.startsWith("not.")
  const limpia = negado ? expresion.slice(4) : expresion
  const punto = limpia.indexOf(".")
  const operador = limpia.slice(0, punto)
  const valor = limpia.slice(punto + 1)
  const base: Predicado = (fila) => {
    const actual = texto(fila[columna])
    switch (operador) {
      case "eq":
        return actual === valor
      case "neq":
        return actual !== valor
      case "is":
        return valor === "null" ? actual === null : actual === valor
      case "in":
        return valor
          .replace(/^\(|\)$/g, "")
          .split(",")
          .map((v) => v.replace(/^"|"$/g, ""))
          .includes(actual ?? "")
      case "gte":
        return actual !== null && actual >= valor
      case "lte":
        return actual !== null && actual <= valor
      case "gt":
        return actual !== null && actual > valor
      case "lt":
        return actual !== null && actual < valor
      default:
        return true
    }
  }
  return negado ? (fila) => !base(fila) : base
}

/** Filtros de nivel raíz (`columna=op.valor`). Los de embebidos (`tabla.col`) se ignoran. */
export function aplicarFiltros<T>(filas: readonly T[], parametros: URLSearchParams): T[] {
  const predicados: Predicado[] = []
  for (const [clave, valor] of parametros) {
    if (!RESERVADAS.has(clave) && !clave.includes(".")) predicados.push(predicado(clave, valor))
  }
  return filas.filter((fila) => predicados.every((p) => p(fila as Fila)))
}

export function aplicarOrden<T>(filas: readonly T[], orden: string | null): T[] {
  if (!orden) return [...filas]
  const criterios = orden.split(",").map((parte) => {
    const [columna = "", direccion = "asc"] = parte.split(".")
    return { columna, signo: direccion === "desc" ? -1 : 1 }
  })
  return filas.toSorted((a, b) => {
    for (const { columna, signo } of criterios) {
      const x = (a as Fila)[columna]
      const y = (b as Fila)[columna]
      if (x === y) continue
      if (x === null || x === undefined) return 1
      if (y === null || y === undefined) return -1
      return (x < y ? -1 : 1) * signo
    }
    return 0
  })
}
