import { getResponse } from "msw"
import { reiniciarMocks } from "../../_composicion/reiniciar-mocks"
import { handlers } from "../../_composicion/handlers"

/**
 * Backend simulado (modo demo): supabase-js del navegador y del servidor llegan aquí y los
 * handlers MSW responden con el estado en memoria. Apagado fuera de demo.
 */
async function atender(request: Request) {
  if (process.env.NEXT_PUBLIC_DEMO !== "true") return new Response(null, { status: 404 })
  if (new URL(request.url).pathname.endsWith("/__reiniciar")) {
    reiniciarMocks()
    return new Response(null, { status: 204 })
  }
  const respuesta = await getResponse(handlers, request)
  return respuesta ?? Response.json({ message: "Ruta no simulada" }, { status: 404 })
}

export { atender as DELETE, atender as GET, atender as PATCH, atender as POST, atender as PUT }
