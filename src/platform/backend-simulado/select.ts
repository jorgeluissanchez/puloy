export type NodoSelect =
  | { tipo: "columna"; nombre: string }
  | { tipo: "todas" }
  | { tipo: "embebido"; alias: string; tabla: string; hijos: NodoSelect[]; pista?: true }

function partirNivel(texto: string): string[] {
  const partes: string[] = []
  let profundidad = 0
  let actual = ""
  for (const caracter of texto) {
    if (caracter === "(") profundidad++
    if (caracter === ")") profundidad--
    if (caracter === "," && profundidad === 0) {
      partes.push(actual)
      actual = ""
    } else actual += caracter
  }
  if (actual) partes.push(actual)
  return partes.map((p) => p.trim()).filter(Boolean)
}

/** Interpreta el `select=` de PostgREST: columnas, `*`, `alias:tabla(...)` y `tabla(...)`; ignora la pista de relación `tabla!fk(...)`. */
export function parsearSelect(texto: string | null): NodoSelect[] {
  if (!texto) return [{ tipo: "todas" }]
  return partirNivel(texto).map((parte): NodoSelect => {
    const apertura = parte.indexOf("(")
    if (apertura === -1)
      return parte === "*" ? { tipo: "todas" } : { tipo: "columna", nombre: parte.split(":").at(-1) ?? parte }
    const cabeza = parte.slice(0, apertura).replace(/!inner$/, "")
    const sinPista = cabeza.replace(/!.*$/, "")
    const [alias, tabla] = sinPista.includes(":") ? (sinPista.split(":") as [string, string]) : [sinPista, sinPista]
    const hijos = parsearSelect(parte.slice(apertura + 1, -1))
    return sinPista === cabeza
      ? { tipo: "embebido", alias, tabla, hijos }
      : { tipo: "embebido", alias, tabla, hijos, pista: true }
  })
}
