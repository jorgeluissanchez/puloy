import { describe, expect, it } from "vitest"
import { datos, EVENTO_DEMO } from "@/platform/backend-simulado"
import { iniciarSesionComo } from "@/test/sesion"

const pedir = (metodo: string, camino: string, cuerpo?: unknown) =>
  fetch(`http://localhost/api${camino}`, {
    method: metodo,
    headers: cuerpo === undefined ? undefined : { "Content-Type": "application/json" },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  })

async function crearEventoConConfiguracion() {
  const r = await pedir("POST", "/eventos", {
    nombre: "Evento borrable",
    inicio: "2027-03-01",
    fin: "2027-03-02",
    lugar: "Plaza",
    descripcion: "",
  })
  const { id } = (await r.json()) as { id: string }
  const d = datos()
  d.categories.push({ id: "cat-borrable", event_id: id, name: "Salsa", description: null, sort_order: 1 })
  d.groups.push({
    id: "g-borrable",
    event_id: id,
    category_id: "cat-borrable",
    name: "Orquesta borrable",
    performance_order: 1,
    performance_night: "2027-03-01",
    members_count: null,
    disqualified_at: null,
    disqualification_reason: null,
    created_at: new Date().toISOString(),
  })
  d.group_contacts.push({ group_id: "g-borrable", rep_name: "R", rep_email: null, rep_phone: null })
  const jurado = d.profiles.find((p) => p.role === "juror")?.id ?? ""
  d.event_jurors.push({ event_id: id, juror_id: jurado, assigned_at: new Date().toISOString() })
  return id
}

describe("DELETE /api/eventos/:id", () => {
  it("borra el evento con sus categorías, agrupaciones, contactos y jurados asignados", async () => {
    await iniciarSesionComo("admin")
    const id = await crearEventoConConfiguracion()
    const r = await pedir("DELETE", `/eventos/${id}`)
    expect(r.status).toBe(204)
    const d = datos()
    expect(d.events.some((e) => e.id === id)).toBe(false)
    expect(d.categories.some((c) => c.event_id === id)).toBe(false)
    expect(d.groups.some((g) => g.event_id === id)).toBe(false)
    expect(d.group_contacts.some((c) => c.group_id === "g-borrable")).toBe(false)
    expect(d.event_jurors.some((j) => j.event_id === id)).toBe(false)
  })

  it("409 si el evento ya tiene calificaciones y no borra nada", async () => {
    await iniciarSesionComo("admin")
    const antes = datos().groups.filter((g) => g.event_id === EVENTO_DEMO).length
    const r = await pedir("DELETE", `/eventos/${EVENTO_DEMO}`)
    expect(r.status).toBe(409)
    expect(await r.json()).toMatchObject({ error: { code: "event_has_scores" } })
    expect(datos().events.some((e) => e.id === EVENTO_DEMO)).toBe(true)
    expect(datos().groups.filter((g) => g.event_id === EVENTO_DEMO).length).toBe(antes)
  })

  it("un jurado no puede borrar eventos (403)", async () => {
    await iniciarSesionComo("atorres")
    const r = await pedir("DELETE", `/eventos/${EVENTO_DEMO}`)
    expect(r.status).toBe(403)
    expect(datos().events.some((e) => e.id === EVENTO_DEMO)).toBe(true)
  })
})
