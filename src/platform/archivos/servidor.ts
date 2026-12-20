import "server-only"
import { z } from "zod"
import { ruta, type RutaApi } from "../api/enrutador"
import { ErrorApi } from "../api/errores"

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
