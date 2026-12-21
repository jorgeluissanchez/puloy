import { z } from "zod"
import { ruta, type ClienteDeRuta, type RutaApi } from "@/platform/api/enrutador"
import { ErrorApi } from "@/platform/api/errores"
import { BUCKET_ARCHIVOS, firmarRutas, olvidarFirma, validarImagen } from "@/platform/archivos/servidor"
import { esquemaEvento } from "../model/evento"
import { eventoFilaSchema, SELECT_EVENTO, type EventoFila } from "./dto"
import { aEscritura, aEvento } from "./mapper"

const esquemaInterruptor = z.object({ interruptor: z.enum(["calificacion", "ranking"]), valor: z.boolean() })

/** Filas → eventos con la URL firmada de su imagen (una sola petición a Storage para toda la lista). */
async function conImagenes(supabase: ClienteDeRuta, filas: EventoFila[]) {
  const urls = await firmarRutas(
    supabase,
    filas.map((f) => f.image_path),
  )
  return filas.map((f) => aEvento(f, f.image_path ? (urls.get(f.image_path) ?? null) : null))
}

async function rutaImagenActual(supabase: ClienteDeRuta, id: string) {
  const { data, error } = await supabase.from("events").select("image_path").eq("id", id).maybeSingle()
  if (error) throw error
  if (!data) throw new ErrorApi(404, "evento_no_encontrado", "evento_no_encontrado")
  return data.image_path
}

async function borrarObjeto(supabase: ClienteDeRuta, rutaObjeto: string | null) {
  if (!rutaObjeto) return
  olvidarFirma(rutaObjeto)
  await supabase.storage.from(BUCKET_ARCHIVOS).remove([rutaObjeto])
}

/** `/api/eventos`: lectura con la sesión (RLS: el admin ve todos; el jurado, los suyos); escritura solo admin. */
export const rutasEventos: RutaApi[] = [
  ruta("GET", "/eventos", async ({ supabase, requerir }) => {
    await requerir()
    const { data, error } = await supabase.from("events").select(SELECT_EVENTO).order("starts_on", { ascending: false })
    if (error) throw error
    return conImagenes(supabase, eventoFilaSchema.array().parse(data))
  }),

  ruta("POST", "/eventos", async ({ supabase, requerir, cuerpo }) => {
    await requerir("admin")
    const evento = await cuerpo(esquemaEvento)
    const { data, error } = await supabase.from("events").insert(aEscritura(evento)).select(SELECT_EVENTO).single()
    if (error) throw error
    return aEvento(eventoFilaSchema.parse(data))
  }),

  ruta("GET", "/eventos/:id", async ({ supabase, requerir, param }) => {
    await requerir()
    const { data, error } = await supabase.from("events").select(SELECT_EVENTO).eq("id", param("id")).single()
    if (error) throw error
    const [evento] = await conImagenes(supabase, [eventoFilaSchema.parse(data)])
    return evento
  }),

  ruta("PUT", "/eventos/:id", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("admin")
    const evento = await cuerpo(esquemaEvento)
    const { error } = await supabase.from("events").update(aEscritura(evento)).eq("id", param("id"))
    if (error) throw error
  }),

  /** Borra el evento y su configuración si nadie calificó; events no tiene policy de delete → clave de servicio. */
  ruta("DELETE", "/eventos/:id", async ({ requerir, servicio, param }) => {
    await requerir("admin")
    const id = param("id")
    const db = servicio()
    const imagen = await rutaImagenActual(db, id)
    const grupos = await db.from("groups").select("id").eq("event_id", id)
    if (grupos.error) throw grupos.error
    const idsGrupos = grupos.data.map((g) => g.id)
    if (idsGrupos.length) {
      const calificadas = await db.from("scores").select("id").in("group_id", idsGrupos).limit(1)
      if (calificadas.error) throw calificadas.error
      if (calificadas.data.length) throw new ErrorApi(409, "event_has_scores", "event_has_scores")
    }
    for (const tabla of ["event_jurors", "groups", "categories"] as const) {
      const { error } = await db.from(tabla).delete().eq("event_id", id)
      if (error) throw error
    }
    await borrarObjeto(db, imagen)
    const { error } = await db.from("events").delete().eq("id", id)
    if (error) throw error
  }),

  /** Imagen del evento (multipart `archivo`): sube `eventos/<id>/<uuid>.<ext>`, la enlaza y borra la anterior. */
  ruta("POST", "/eventos/:id/imagen", async ({ supabase, requerir, param, request }) => {
    await requerir("admin")
    const id = z
      .string()
      .regex(/^[a-z0-9-]{1,64}$/i)
      .safeParse(param("id"))
    if (!id.success) throw new ErrorApi(404, "evento_no_encontrado", "evento_no_encontrado")
    const formulario = await request.formData().catch(() => null)
    const { archivo, extension } = validarImagen(formulario?.get("archivo"))
    const anterior = await rutaImagenActual(supabase, id.data)
    const destino = `eventos/${id.data}/${crypto.randomUUID()}.${extension}`
    const subida = await supabase.storage
      .from(BUCKET_ARCHIVOS)
      .upload(destino, archivo, { contentType: archivo.type, upsert: false })
    if (subida.error) throw subida.error
    const { error } = await supabase.from("events").update({ image_path: destino }).eq("id", id.data)
    if (error) {
      await borrarObjeto(supabase, destino)
      throw error
    }
    await borrarObjeto(supabase, anterior)
    const urls = await firmarRutas(supabase, [destino])
    return { ruta: destino, url: urls.get(destino) ?? null }
  }),

  ruta("DELETE", "/eventos/:id/imagen", async ({ supabase, requerir, param }) => {
    await requerir("admin")
    const anterior = await rutaImagenActual(supabase, param("id"))
    const { error } = await supabase.from("events").update({ image_path: null }).eq("id", param("id"))
    if (error) throw error
    await borrarObjeto(supabase, anterior)
  }),

  ruta("PATCH", "/eventos/:id/interruptores", async ({ supabase, requerir, cuerpo, param }) => {
    await requerir("admin")
    const { interruptor, valor } = await cuerpo(esquemaInterruptor)
    const cambio = interruptor === "calificacion" ? { scoring_enabled: valor } : { ranking_published: valor }
    const { error } = await supabase.from("events").update(cambio).eq("id", param("id"))
    if (error) throw error
  }),
]
