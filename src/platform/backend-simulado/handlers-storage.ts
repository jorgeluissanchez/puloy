import { http, HttpResponse } from "msw"
import { datos } from "./estado"
import { actorDe } from "./sesion"

interface Objeto {
  tipo: string
  bytes: ArrayBuffer
}

const CLAVE = "__puloyArchivosSimulados"
type ConArchivos = typeof globalThis & { [CLAVE]?: Map<string, Objeto> }

const objetos = () => ((globalThis as ConArchivos)[CLAVE] ??= new Map())
export const reiniciarArchivos = () => objetos().clear()

const BUCKETS = new Set(["archivos"])

/** `/storage/v1/object[/sign]/<bucket>/<ruta>` → bucket y ruta. */
function ubicar(url: string, firmado: boolean) {
  const resto = new URL(url).pathname.split(firmado ? "/storage/v1/object/sign/" : "/storage/v1/object/")[1] ?? ""
  const [bucket = "", ...partes] = resto.split("/").map(decodeURIComponent)
  return { bucket, ruta: partes.join("/") }
}

const rechazo = (status: number, message: string) =>
  HttpResponse.json({ statusCode: String(status), error: "Unauthorized", message }, { status })

const RLS = "new row violates row-level security policy"

/** Storage de Supabase lo justo para el bucket privado: subir (admin), firmar (con sesión), leer firmado y borrar. */
export const handlersStorage = [
  http.post(/\/storage\/v1\/object\/sign\//, async ({ request }) => {
    const actor = actorDe(request, datos())
    if (actor.tipo === "anonimo") return rechazo(400, "Invalid JWT")
    const { bucket, ruta } = ubicar(request.url, true)
    // createSignedUrls: `/object/sign/<bucket>` con `{ paths }` → una firma por ruta.
    if (!ruta && BUCKETS.has(bucket)) {
      const { paths = [] } = (await request.json()) as { paths?: string[] }
      return HttpResponse.json(
        paths.map((path) =>
          objetos().has(`${bucket}/${path}`)
            ? { path, error: null, signedURL: `/object/sign/${bucket}/${path}?token=firma-demo` }
            : { path, error: "Object not found", signedURL: null },
        ),
      )
    }
    if (!BUCKETS.has(bucket) || !objetos().has(`${bucket}/${ruta}`))
      return HttpResponse.json({ statusCode: "404", error: "not_found", message: "Object not found" }, { status: 404 })
    return HttpResponse.json({ signedURL: `/object/sign/${bucket}/${ruta}?token=firma-demo` })
  }),

  http.get(/\/storage\/v1\/object\/sign\//, ({ request }) => {
    const { bucket, ruta } = ubicar(request.url, true)
    const objeto = objetos().get(`${bucket}/${ruta}`)
    if (!objeto || new URL(request.url).searchParams.get("token") !== "firma-demo")
      return HttpResponse.json({ message: "Object not found" }, { status: 404 })
    return new HttpResponse(objeto.bytes, { headers: { "Content-Type": objeto.tipo } })
  }),

  http.post(/\/storage\/v1\/object\/[^/]+\/.+/, async ({ request }) => {
    const actor = actorDe(request, datos())
    const esAdmin = actor.tipo === "servicio" || (actor.tipo === "perfil" && actor.perfil.role === "admin")
    if (!esAdmin) return rechazo(403, RLS)
    const { bucket, ruta } = ubicar(request.url, false)
    if (!BUCKETS.has(bucket)) return rechazo(404, "Bucket not found")
    const clave = `${bucket}/${ruta}`
    if (objetos().has(clave)) return rechazo(409, "The resource already exists")
    // storage-js manda el archivo en un FormData con nombre de campo vacío.
    const archivo = (await request.formData().catch(() => null))?.get("")
    if (!(archivo instanceof Blob)) return rechazo(400, "Archivo vacío")
    objetos().set(clave, { tipo: archivo.type, bytes: await archivo.arrayBuffer() })
    return HttpResponse.json({ Id: crypto.randomUUID(), Key: clave })
  }),

  http.delete(/\/storage\/v1\/object\/[^/]+$/, async ({ request }) => {
    const actor = actorDe(request, datos())
    const esAdmin = actor.tipo === "servicio" || (actor.tipo === "perfil" && actor.perfil.role === "admin")
    if (!esAdmin) return rechazo(403, RLS)
    const { bucket } = ubicar(request.url, false)
    const { prefixes = [] } = (await request.json()) as { prefixes?: string[] }
    const borrados = prefixes.filter((ruta) => objetos().delete(`${bucket}/${ruta}`))
    return HttpResponse.json(borrados.map((name) => ({ name, bucket_id: bucket })))
  }),
]
