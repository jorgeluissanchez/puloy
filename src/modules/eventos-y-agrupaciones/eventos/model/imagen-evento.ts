export const TIPOS_IMAGEN_EVENTO = ["image/png", "image/jpeg", "image/webp"] as const
export const TAMANO_MAXIMO_IMAGEN = 10 * 1024 * 1024
export const LADO_MAXIMO_IMAGEN = 1600
export const FORMATO_IMAGEN_EVENTO = "PNG, JPG o WEBP de hasta 10 MB"

/** Valor del campo: la imagen guardada (`url` firmada), una nueva por subir (`archivo` + vista previa) o ninguna. */
export type ImagenFormulario = { url: string; archivo?: undefined } | { url: string; archivo: File } | null

/** Mensaje si el archivo no sirve; null si se puede subir. */
export function problemaDeImagen(archivo: Pick<File, "type" | "size">): string | null {
  if (!(TIPOS_IMAGEN_EVENTO as readonly string[]).includes(archivo.type)) return "Usa una imagen PNG, JPG o WEBP"
  if (archivo.size > TAMANO_MAXIMO_IMAGEN) return "La imagen pesa más de 10 MB"
  return null
}

/** Medidas para que el lado mayor no pase de `maximo` (sin agrandar las pequeñas). */
export function medidasAjustadas(ancho: number, alto: number, maximo = LADO_MAXIMO_IMAGEN) {
  const escala = Math.min(1, maximo / Math.max(ancho, alto))
  return { ancho: Math.round(ancho * escala), alto: Math.round(alto * escala) }
}

/** Qué hacer con la imagen al guardar el evento. */
export function cambioDeImagen(
  inicial: ImagenFormulario,
  actual: ImagenFormulario,
): { tipo: "subir"; archivo: File } | { tipo: "quitar" } | null {
  if (actual?.archivo) return { tipo: "subir", archivo: actual.archivo }
  if (inicial && !actual) return { tipo: "quitar" }
  return null
}
