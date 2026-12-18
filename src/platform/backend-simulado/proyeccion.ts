import { puedeLeer } from "./rls"
import { relaciones } from "./relaciones"
import type { NodoSelect } from "./select"
import type { Actor, Datos, NombreTabla } from "./tipos"

type Fila = Record<string, unknown>

/** Aplica el `select` a una fila, resolviendo embebidos con las mismas reglas de RLS. */
export function proyectar(tabla: NombreTabla, fila: Fila, nodos: NodoSelect[], actor: Actor, datos: Datos): Fila {
  const salida: Fila = {}
  for (const nodo of nodos) {
    if (nodo.tipo === "todas") Object.assign(salida, fila)
    else if (nodo.tipo === "columna") salida[nodo.nombre] = fila[nodo.nombre]
    else {
      const relacion = relaciones[tabla]?.[nodo.tabla as NombreTabla]
      if (!relacion) throw new Error(`Relación no declarada: ${tabla} → ${nodo.tabla}`)
      const candidatas = (datos[relacion.destino] as Fila[]).filter(
        (otra) =>
          otra[relacion.remota] === fila[relacion.local] && puedeLeer(relacion.destino, otra as never, actor, datos),
      )
      const proyectadas = candidatas.map((otra) => proyectar(relacion.destino, otra, nodo.hijos, actor, datos))
      salida[nodo.alias] = relacion.tipo === "uno" ? (proyectadas[0] ?? null) : proyectadas
    }
  }
  return salida
}
