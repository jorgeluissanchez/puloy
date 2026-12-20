import { medidasAjustadas } from "../model/imagen-evento"

/** Redimensiona en el navegador a 1600 px de lado mayor y la pasa a WEBP; si no gana nada, deja la original. */
export async function comprimirImagen(archivo: File): Promise<File> {
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") return archivo
  try {
    const mapa = await createImageBitmap(archivo)
    const { ancho, alto } = medidasAjustadas(mapa.width, mapa.height)
    const lienzo = document.createElement("canvas")
    lienzo.width = ancho
    lienzo.height = alto
    lienzo.getContext("2d")?.drawImage(mapa, 0, 0, ancho, alto)
    mapa.close()
    const blob = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/webp", 0.85))
    const reducida = ancho < mapa.width || alto < mapa.height
    if (!blob || blob.type !== "image/webp" || (!reducida && blob.size >= archivo.size)) return archivo
    return new File([blob], archivo.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" })
  } catch {
    return archivo
  }
}
