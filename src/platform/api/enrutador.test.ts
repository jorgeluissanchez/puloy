import { describe, expect, it } from "vitest"
import { z } from "zod"
import { crearEnrutador, ruta } from "./enrutador"

const enrutar = crearEnrutador([
  ruta("GET", "/eco/:id", async ({ param }) => ({ id: param("id") })),
  ruta("POST", "/eco", async ({ cuerpo }) => cuerpo(z.object({ n: z.number() }))),
  ruta("DELETE", "/eco/:id", async () => undefined),
  ruta("GET", "/privado", async ({ requerir }) => requerir()),
])

const pedir = (metodo: string, camino: string, cuerpo?: unknown) =>
  enrutar(
    new Request(`http://localhost/api${camino}`, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    }),
  )

describe("enrutador de /api", () => {
  it("resuelve parámetros y no deja cachear", async () => {
    const r = await pedir("GET", "/eco/a%20b")
    expect(await r.json()).toEqual({ id: "a b" })
    expect(r.headers.get("cache-control")).toBe("no-store")
  })

  it("204 sin cuerpo, 404 ruta desconocida, 405 método no permitido", async () => {
    expect((await pedir("DELETE", "/eco/1")).status).toBe(204)
    expect((await pedir("GET", "/nada")).status).toBe(404)
    expect((await pedir("PUT", "/eco/1")).status).toBe(405)
  })

  it("valida el cuerpo con zod (400 datos_invalidos)", async () => {
    expect(await (await pedir("POST", "/eco", { n: 1 })).json()).toEqual({ n: 1 })
    const r = await pedir("POST", "/eco", { n: "uno" })
    expect(r.status).toBe(400)
    expect(await r.json()).toMatchObject({ error: { code: "datos_invalidos" } })
  })

  it("sin sesión responde 401", async () => {
    const r = await pedir("GET", "/privado")
    expect(r.status).toBe(401)
    expect(await r.json()).toMatchObject({ error: { code: "no_autenticado" } })
  })
})
