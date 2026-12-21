import { http, HttpResponse } from "msw"
import { respuestaDeError, sinPermisoRls } from "./errores"
import { datos } from "./estado"
import { aplicarFiltros, aplicarOrden } from "./filtros"
import { proyectar } from "./proyeccion"
import { clavePrimaria, enCascada, validarActualizacion, validarBorrado, validarInsercion } from "./restricciones"
import { puedeEscribir, puedeLeer } from "./rls"
import { parsearSelect, type NodoSelect } from "./select"
import { RELACIONES_AMBIGUAS } from "./relaciones"
import { actorDe } from "./sesion"
import type { Actor, Datos, NombreTabla } from "./tipos"

type Fila = Record<string, unknown>

const esTabla = (d: Datos, nombre: string): nombre is NombreTabla => nombre !== "usuarios" && nombre in d

function visibles(tabla: NombreTabla, actor: Actor, d: Datos, parametros: URLSearchParams): Fila[] {
  const filas = (d[tabla] as Fila[]).filter((f) => puedeLeer(tabla, f as never, actor, d))
  return aplicarFiltros(filas, parametros)
}

function embebidoAmbiguo(tabla: string, nodos: NodoSelect[]): string | null {
  for (const nodo of nodos) {
    if (nodo.tipo !== "embebido") continue
    if (!nodo.pista && RELACIONES_AMBIGUAS.has(`${tabla}→${nodo.tabla}`)) return `${tabla}' and '${nodo.tabla}`
    const interno = embebidoAmbiguo(nodo.tabla, nodo.hijos)
    if (interno) return interno
  }
  return null
}

function responder(request: Request, tabla: NombreTabla, filas: Fila[], actor: Actor, d: Datos, estado = 200) {
  const parametros = new URL(request.url).searchParams
  const nodos = parsearSelect(parametros.get("select"))
  const ambiguo = embebidoAmbiguo(tabla, nodos)
  if (ambiguo)
    return HttpResponse.json(
      { code: "PGRST201", message: `Could not embed because more than one relationship was found for '${ambiguo}'` },
      { status: 300 },
    )
  const proyectadas = filas.map((f) => proyectar(tabla, f, nodos, actor, d))
  if ((request.headers.get("accept") ?? "").includes("vnd.pgrst.object")) {
    if (proyectadas.length !== 1) {
      return HttpResponse.json(
        { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned" },
        { status: 406 },
      )
    }
    return HttpResponse.json(proyectadas[0], { status: estado })
  }
  return HttpResponse.json(proyectadas, { status: estado })
}

const quiereRepresentacion = (request: Request) =>
  (request.headers.get("prefer") ?? "").includes("return=representation")

function mismaClave(tabla: NombreTabla, a: Fila, b: Fila) {
  return (clavePrimaria[tabla] ?? ["id"]).every((columna) => a[columna] === b[columna])
}

/** Emulación mínima de PostgREST: lectura con RLS, embebidos, filtros, orden, inserción, upsert, actualización y borrado. */
export const handlersRest = [
  http.get("*/rest/v1/:tabla", ({ request, params }) => {
    const d = datos()
    const tabla = String(params.tabla)
    if (!esTabla(d, tabla))
      return HttpResponse.json({ code: "42P01", message: "relation does not exist" }, { status: 404 })
    const actor = actorDe(request, d)
    const parametros = new URL(request.url).searchParams
    let filas = aplicarOrden(visibles(tabla, actor, d, parametros), parametros.get("order"))
    const desde = Number(parametros.get("offset") ?? 0)
    const limite = parametros.get("limit")
    filas = filas.slice(desde, limite ? desde + Number(limite) : undefined)
    return responder(request, tabla, filas, actor, d)
  }),

  http.post("*/rest/v1/:tabla", async ({ request, params }) => {
    const d = datos()
    const tabla = String(params.tabla)
    if (!esTabla(d, tabla)) return HttpResponse.json({ message: "relation does not exist" }, { status: 404 })
    const actor = actorDe(request, d)
    try {
      if (!puedeEscribir(tabla, actor)) throw sinPermisoRls()
      const cuerpo = (await request.json()) as Fila | Fila[]
      const entradas = Array.isArray(cuerpo) ? cuerpo : [cuerpo]
      const upsert = (request.headers.get("prefer") ?? "").includes("resolution=merge-duplicates")
      const coleccion = d[tabla] as Fila[]
      const creadas = entradas.map((entrada) => {
        const existente = upsert ? coleccion.find((f) => mismaClave(tabla, f, entrada)) : undefined
        if (existente) return Object.assign(existente, validarActualizacion(tabla, existente, entrada, d))
        const fila = validarInsercion(tabla, entrada, d)
        coleccion.push(fila)
        return fila
      })
      return quiereRepresentacion(request)
        ? responder(request, tabla, creadas, actor, d, 201)
        : new HttpResponse(null, { status: 201 })
    } catch (error) {
      return respuestaDeError(error)
    }
  }),

  http.patch("*/rest/v1/:tabla", async ({ request, params }) => {
    const d = datos()
    const tabla = String(params.tabla)
    if (!esTabla(d, tabla)) return HttpResponse.json({ message: "relation does not exist" }, { status: 404 })
    const actor = actorDe(request, d)
    try {
      if (!puedeEscribir(tabla, actor)) throw sinPermisoRls()
      const cambios = (await request.json()) as Fila
      const objetivo = visibles(tabla, actor, d, new URL(request.url).searchParams)
      const nuevas = objetivo.map((fila) => validarActualizacion(tabla, fila, cambios, d))
      objetivo.forEach((fila, i) => Object.assign(fila, nuevas[i]))
      return quiereRepresentacion(request)
        ? responder(request, tabla, objetivo, actor, d)
        : new HttpResponse(null, { status: 204 })
    } catch (error) {
      return respuestaDeError(error)
    }
  }),

  http.delete("*/rest/v1/:tabla", ({ request, params }) => {
    const d = datos()
    const tabla = String(params.tabla)
    if (!esTabla(d, tabla)) return HttpResponse.json({ message: "relation does not exist" }, { status: 404 })
    const actor = actorDe(request, d)
    try {
      if (!puedeEscribir(tabla, actor)) throw sinPermisoRls()
      const objetivo = visibles(tabla, actor, d, new URL(request.url).searchParams)
      for (const fila of objetivo) validarBorrado(tabla, fila, d, actor.tipo === "servicio")
      for (const fila of objetivo) enCascada(tabla, fila, d)
      ;(d as unknown as Record<string, Fila[]>)[tabla] = (d[tabla] as Fila[]).filter((f) => !objetivo.includes(f))
      return quiereRepresentacion(request)
        ? responder(request, tabla, objetivo, actor, d)
        : new HttpResponse(null, { status: 204 })
    } catch (error) {
      return respuestaDeError(error)
    }
  }),
]
