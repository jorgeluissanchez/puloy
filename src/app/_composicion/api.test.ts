import { describe, expect, it } from "vitest"
import { cerrarSesion, iniciarSesionComo } from "@/test/sesion"

const BASE = "http://localhost"
const pedir = (metodo: string, camino: string, cuerpo?: unknown) =>
  fetch(`${BASE}/api${camino}`, {
    method: metodo,
    headers: cuerpo === undefined ? undefined : { "Content-Type": "application/json" },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  })

const ADMIN: Array<[string, string, unknown?]> = [
  ["GET", "/jurados"],
  ["GET", "/jurados/fichas"],
  ["POST", "/jurados", { nombres: "Ana", apellidos: "Ruiz" }],
  ["GET", "/eventos/e-2027/jurados"],
  ["GET", "/eventos/e-2027/avance"],
  ["GET", "/agrupaciones/g-01"],
  ["POST", "/eventos", { nombre: "X", inicio: "2027-02-05", fin: "2027-02-06", lugar: "B", descripcion: "" }],
  ["PATCH", "/eventos/e-2027/interruptores", { interruptor: "ranking", valor: true }],
  ["DELETE", "/categorias/cat-salsa"],
  ["POST", "/calificaciones/s-1/anulacion", { motivo: "x" }],
]

describe("/api: sesión y permisos", () => {
  it("sin sesión todo responde 401", async () => {
    for (const camino of ["/eventos", "/mis-eventos", "/criterios", "/auth/sesion", "/jurados"]) {
      expect({ camino, status: (await pedir("GET", camino)).status }).toEqual({ camino, status: 401 })
    }
  })

  it("login deja la sesión en una cookie httpOnly y devuelve el inicio del rol; logout la borra", async () => {
    const r = await pedir("POST", "/auth/login", { usuario: "ADMIN ", contrasena: "Admin2027!" })
    expect(await r.json()).toEqual({ rol: "admin", destino: "/admin" })
    expect(r.headers.getSetCookie().join("\n")).toMatch(/sb-.*-auth-token=.*HttpOnly/i)
    expect(await (await pedir("GET", "/auth/sesion")).json()).toMatchObject({ rol: "admin", inicio: "/admin" })
    expect((await pedir("POST", "/auth/logout")).status).toBe(204)
    expect((await pedir("GET", "/auth/sesion")).status).toBe(401)
  })

  it("credenciales incorrectas: 401 sin decir si el usuario existe", async () => {
    const r = await pedir("POST", "/auth/login", { usuario: "nadie", contrasena: "x" })
    expect(r.status).toBe(401)
    expect(await r.json()).toEqual({ error: { code: "credenciales_invalidas", message: "credenciales_invalidas" } })
  })

  it("un jurado recibe 403 en los endpoints de administración", async () => {
    await iniciarSesionComo("atorres")
    for (const [metodo, camino, cuerpo] of ADMIN) {
      const { status } = await pedir(metodo, camino, cuerpo)
      expect({ metodo, camino, status }).toEqual({ metodo, camino, status: 403 })
    }
    expect((await pedir("GET", "/mis-eventos")).status).toBe(200)
  })

  it("el admin no califica: enviar es solo de jurados", async () => {
    await iniciarSesionComo("admin")
    const r = await pedir("POST", "/calificar/g-02/calificaciones", { notas: {}, penalizada: false, motivo: "" })
    expect(r.status).toBe(403)
  })

  it("el admin crea una cuenta de jurado con la clave secreta del servidor", async () => {
    await iniciarSesionComo("admin")
    const r = await pedir("POST", "/jurados", { nombres: "Gabriela", apellidos: "Núñez" })
    expect(await r.json()).toMatchObject({ ok: true, credenciales: { usuario: "gnunez" } })
    expect((await pedir("POST", "/jurados", { nombres: "", apellidos: "" })).status).toBe(400)
    await cerrarSesion()
    const entra = await pedir("POST", "/auth/login", { usuario: "gnunez", contrasena: "mala" })
    expect(entra.status).toBe(401)
  })

  it("los errores de la base llegan con su código para que la UI los explique", async () => {
    await iniciarSesionComo("admin")
    const r = await pedir("POST", "/eventos/e-2027/jurados", { juradoId: "00000000-0000-4000-8000-000000000001" })
    expect(r.status).toBe(409)
    expect(await r.json()).toMatchObject({ error: { message: expect.stringContaining("event_jurors_pkey") } })
  })
})

function subir(tipo = "image/png") {
  const formulario = new FormData()
  formulario.set("archivo", new File([new Uint8Array([137, 80, 78, 71])], "Foto Orquesta.png", { type: tipo }))
  formulario.set("carpeta", "agrupaciones")
  return fetch(`${BASE}/api/archivos`, { method: "POST", body: formulario })
}

describe("/api/archivos (bucket privado)", () => {
  it("el admin sube, firma una URL temporal y borra", async () => {
    await iniciarSesionComo("admin")
    const { ruta } = (await (await subir()).json()) as { ruta: string }
    expect(ruta).toMatch(/^agrupaciones\/[0-9a-f-]+-foto-orquesta\.png$/)
    const firmada = (await (await pedir("GET", `/archivos?ruta=${encodeURIComponent(ruta)}`)).json()) as {
      url: string
    }
    expect(firmada.url).toContain("token=")
    expect((await fetch(firmada.url)).status).toBe(200)
    expect((await pedir("DELETE", `/archivos?ruta=${encodeURIComponent(ruta)}`)).status).toBe(204)
    expect((await pedir("GET", `/archivos?ruta=${encodeURIComponent(ruta)}`)).status).toBe(404)
  })

  it("rechaza tipos no permitidos y rutas con ..", async () => {
    await iniciarSesionComo("admin")
    expect((await subir("text/html")).status).toBe(415)
    expect((await pedir("GET", "/archivos?ruta=../secreto")).status).toBe(400)
  })

  it("un jurado no sube archivos", async () => {
    await iniciarSesionComo("atorres")
    expect((await subir()).status).toBe(403)
  })
})

function subirImagen(evento: string, tipo = "image/webp", tamano = 4) {
  const formulario = new FormData()
  formulario.set("archivo", new File([new Uint8Array(tamano)], "afiche.webp", { type: tipo }))
  return fetch(`${BASE}/api/eventos/${evento}/imagen`, { method: "POST", body: formulario })
}

describe("/api/eventos/:id/imagen", () => {
  it("el admin sube, reemplaza (borra la anterior) y quita la imagen; la lista trae la URL firmada", async () => {
    await iniciarSesionComo("admin")
    const primera = (await (await subirImagen("e-2027")).json()) as { ruta: string; url: string }
    expect(primera.ruta).toMatch(/^eventos\/e-2027\/[0-9a-f-]+\.webp$/)
    expect(primera.url).toContain("token=")
    const segunda = (await (await subirImagen("e-2027")).json()) as { ruta: string }
    expect((await pedir("GET", `/archivos?ruta=${encodeURIComponent(primera.ruta)}`)).status).toBe(404)
    const lista = (await (await pedir("GET", "/eventos")).json()) as Array<{
      id: string
      imagenRuta: string
      imagenUrl: string
    }>
    const evento = lista.find((e) => e.id === "e-2027")
    expect(evento?.imagenRuta).toBe(segunda.ruta)
    expect(evento?.imagenUrl).toContain("token=")
    expect((await pedir("DELETE", "/eventos/e-2027/imagen")).status).toBe(204)
    const detalle = (await (await pedir("GET", "/eventos/e-2027")).json()) as { imagenRuta: string | null }
    expect(detalle.imagenRuta).toBeNull()
    expect((await pedir("GET", `/archivos?ruta=${encodeURIComponent(segunda.ruta)}`)).status).toBe(404)
  })

  it("valida tipo y tamaño", async () => {
    await iniciarSesionComo("admin")
    expect((await subirImagen("e-2027", "application/pdf")).status).toBe(415)
    expect((await subirImagen("e-2027", "image/png", 10 * 1024 * 1024 + 1)).status).toBe(413)
  })

  it("solo el admin sube o quita la imagen", async () => {
    await iniciarSesionComo("atorres")
    expect((await subirImagen("e-2027")).status).toBe(403)
    expect((await pedir("DELETE", "/eventos/e-2027/imagen")).status).toBe(403)
    await cerrarSesion()
    expect((await subirImagen("e-2027")).status).toBe(401)
  })
})

describe("evento pasado sin agrupaciones y con un jurado", () => {
  it("ninguna lectura del evento falla", async () => {
    await iniciarSesionComo("admin")
    const evento = (await (
      await pedir("POST", "/eventos", {
        nombre: "Vacío",
        inicio: "2026-12-01",
        fin: "2026-12-16",
        lugar: "B",
        descripcion: "",
      })
    ).json()) as { id: string }
    const jurados = (await (await pedir("GET", "/jurados")).json()) as Array<{ id: string }>
    expect((await pedir("POST", `/eventos/${evento.id}/jurados`, { juradoId: jurados[0]?.id })).status).toBeLessThan(
      300,
    )
    const caminos = [
      "",
      "/categorias",
      "/agrupaciones",
      "/jurados",
      "/jurados/avance",
      "/avance",
      "/calificaciones",
      "/ranking",
      "/orden-salida",
    ].map((c) => `/eventos/${evento.id}${c}`)
    for (const camino of [...caminos, "/jurados/fichas", "/eventos"]) {
      const r = await pedir("GET", camino)
      expect({ camino, status: r.status, cuerpo: r.ok ? "" : await r.text() }).toEqual({
        camino,
        status: 200,
        cuerpo: "",
      })
    }
  })
})

describe("simulador: embebidos ambiguos como PostgREST", () => {
  it("rechaza groups→categories sin pista de FK y lo acepta con ella", async () => {
    await iniciarSesionComo("admin")
    const { urlSupabase, clavePublica } = await import("@/platform/supabase/config")
    const pedirRest = (select: string) =>
      fetch(`${urlSupabase()}/rest/v1/groups?select=${encodeURIComponent(select)}`, {
        headers: { apikey: clavePublica(), authorization: `Bearer ${clavePublica()}` },
      })
    const ambigua = await pedirRest("id,category:categories(name)")
    expect(ambigua.status).toBe(300)
    expect(((await ambigua.json()) as { code: string }).code).toBe("PGRST201")
    expect((await pedirRest("id,category:categories!groups_category_id_fkey(name)")).status).toBe(200)
  })
})
