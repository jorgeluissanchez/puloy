import { http } from "msw"
import { enrutarApi } from "@/app/_composicion/api"

/** Cookies de la sesión como las guardaría el navegador (en Node nadie las guarda por nosotros). */
const tarro = new Map<string, string>()

export const vaciarCookies = () => tarro.clear()

function guardarCookies(respuesta: Response) {
  for (const linea of respuesta.headers.getSetCookie()) {
    const [par = "", ...atributos] = linea.split(";")
    const separador = par.indexOf("=")
    const nombre = par.slice(0, separador).trim()
    const valor = par.slice(separador + 1).trim()
    const vencida = atributos.some((a) => /^\s*max-age=0\s*$/i.test(a)) || valor === ""
    if (vencida) tarro.delete(nombre)
    else tarro.set(nombre, valor)
  }
}

/** Los tests llaman a `/api` igual que el navegador: MSW lo entrega al mismo enrutador que usa Next. */
export const handlerApi = http.all("*/api/*", async ({ request }) => {
  const cabeceras = new Headers(request.headers)
  if (tarro.size > 0) cabeceras.set("cookie", [...tarro].map(([n, v]) => `${n}=${v}`).join("; "))
  const respuesta = await enrutarApi(new Request(request, { headers: cabeceras }))
  guardarCookies(respuesta)
  return respuesta
})
