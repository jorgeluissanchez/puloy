import "server-only"
import { z } from "zod"
import { ruta, type RutaApi } from "../api/enrutador"
import { ErrorApi } from "../api/errores"
import type { ClienteSupabase } from "../supabase/database.types"

/** Bucket privado (ver la migración inicial): nadie lo lee sin una URL firmada que emite este servidor. */
export const BUCKET_ARCHIVOS = "archivos"
const SEGUNDOS_URL_FIRMADA = 5 * 60
const TAMANO_MAXIMO = 10 * 1024 * 1024
const TIPOS_PERMITIDOS = new Set(["image/png", "image/jpeg", "image/webp", "application/pdf"])

const esquemaRuta = z
  .string()
  .min(1)
  .max(300)
  .regex(/^[a-z0-9][a-z0-9/_.-]*$/i, "ruta_invalida")
  .refine((r) => !r.includes(".."), "ruta_invalida")
const esquemaCarpeta = z.string().regex(/^[a-z0-9-]{1,60}$/, "carpeta_invalida")

const nombreSeguro = (nombre: string) =>
  nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(-80) || "archivo"

export const TIPOS_IMAGEN = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" } as const

/** Imagen de un formulario: png/jpeg/webp de hasta 10 MB; devuelve el archivo y su extensión. */
export function validarImagen(valor: FormDataEntryValue | null | undefined) {
  if (!(valor instanceof File)) throw new ErrorApi(400, "archivo_faltante", "archivo_faltante")
  if (valor.size > TAMANO_MAXIMO) throw new ErrorApi(413, "archivo_muy_grande", "archivo_muy_grande")
  const extension = TIPOS_IMAGEN[valor.type as keyof typeof TIPOS_IMAGEN]
  if (!extension) throw new ErrorApi(415, "tipo_no_permitido", "tipo_no_permitido")
  return { archivo: valor, extension }
}

const SEGUNDOS_URL_LISTA = 60 * 60
const MARGEN_CACHE_MS = 10 * 60 * 1000
const CLAVE_CACHE = "__puloyUrlsFirmadas"
type ConCache = typeof globalThis & { [CLAVE_CACHE]?: Map<string, { url: string; vence: number }> }
const cacheFirmas = () => ((globalThis as ConCache)[CLAVE_CACHE] ??= new Map())

/** URLs firmadas de varias rutas en una sola petición, con caché corta en memoria (se renuevan 10 min antes de vencer). */
export async function firmarRutas(supabase: ClienteSupabase, rutas: readonly (string | null)[]) {
  const cache = cacheFirmas()
  const ahora = Date.now()
  const faltan = [...new Set(rutas.filter((r): r is string => !!r && !((cache.get(r)?.vence ?? 0) > ahora)))]
  if (faltan.length) {
    const { data } = await supabase.storage.from(BUCKET_ARCHIVOS).createSignedUrls(faltan, SEGUNDOS_URL_LISTA)
    for (const firma of data ?? [])
      if (firma.path && firma.signedUrl)
        cache.set(firma.path, { url: firma.signedUrl, vence: ahora + SEGUNDOS_URL_LISTA * 1000 - MARGEN_CACHE_MS })
  }
  return new Map(rutas.filter((r): r is string => !!r).map((r) => [r, cache.get(r)?.url ?? null] as const))
}

export const olvidarFirma = (rutaObjeto: string) => cacheFirmas().delete(rutaObjeto)

function rutaDe(url: URL) {
  const leida = esquemaRuta.safeParse(url.searchParams.get("ruta"))
  if (!leida.success) throw new ErrorApi(400, "ruta_invalida", "ruta_invalida")
  return leida.data
}

/** Storage con la sesión del usuario: las políticas de `storage.objects` deciden (admin escribe, sesión lee). */
export const rutasArchivos: RutaApi[] = [
  ruta("POST", "/archivos", async ({ supabase, requerir, request }) => {
    await requerir("admin")
    const formulario = await request.formData().catch(() => null)
    const archivo = formulario?.get("archivo")
    if (!(archivo instanceof File)) throw new ErrorApi(400, "archivo_faltante", "archivo_faltante")
    if (archivo.size > TAMANO_MAXIMO) throw new ErrorApi(413, "archivo_muy_grande", "archivo_muy_grande")
    if (!TIPOS_PERMITIDOS.has(archivo.type)) throw new ErrorApi(415, "tipo_no_permitido", "tipo_no_permitido")
    const carpeta = esquemaCarpeta.safeParse(formulario?.get("carpeta") ?? "general")
    if (!carpeta.success) throw new ErrorApi(400, "carpeta_invalida", "carpeta_invalida")
    const destino = `${carpeta.data}/${crypto.randomUUID()}-${nombreSeguro(archivo.name)}`
    const { error } = await supabase.storage
      .from(BUCKET_ARCHIVOS)
      .upload(destino, archivo, { contentType: archivo.type, upsert: false })
    if (error) throw error
    return { ruta: destino }
  }),

  /** URL firmada de corta duración; `?descargar=1` redirige a ella (sirve en `<img src>` o un enlace). */
  ruta("GET", "/archivos", async ({ supabase, requerir, url }) => {
    await requerir()
    const { data, error } = await supabase.storage
      .from(BUCKET_ARCHIVOS)
      .createSignedUrl(rutaDe(url), SEGUNDOS_URL_FIRMADA)
    if (error || !data) throw new ErrorApi(404, "archivo_no_encontrado", "archivo_no_encontrado")
    if (url.searchParams.has("descargar")) return Response.redirect(data.signedUrl, 302)
    return { url: data.signedUrl, expiraEn: SEGUNDOS_URL_FIRMADA }
  }),

  ruta("DELETE", "/archivos", async ({ supabase, requerir, url }) => {
    await requerir("admin")
    const { error } = await supabase.storage.from(BUCKET_ARCHIVOS).remove([rutaDe(url)])
    if (error) throw error
  }),
]
