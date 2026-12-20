import { api } from "../api/cliente"

/** Sube un archivo al bucket privado por `/api/archivos` (solo admin). Devuelve la ruta para guardarla. */
export async function subirArchivo(archivo: File, carpeta = "general") {
  const formulario = new FormData()
  formulario.set("archivo", archivo)
  formulario.set("carpeta", carpeta)
  return api.post<{ ruta: string }>("/api/archivos", formulario)
}

/** URL firmada (5 min) para mostrar o descargar un archivo guardado. */
export const urlFirmada = (ruta: string) =>
  api.get<{ url: string; expiraEn: number }>(`/api/archivos?ruta=${encodeURIComponent(ruta)}`)

/** Enlace estable que redirige a una URL firmada nueva cada vez (útil en `<img src>`). */
export const enlaceArchivo = (ruta: string) => `/api/archivos?ruta=${encodeURIComponent(ruta)}&descargar=1`
