import { afterEach, describe, expect, it } from "vitest"
import { supabaseNavegador } from "@/platform/supabase"
import { cerrarSesion, iniciarSesionComo } from "@/test/sesion"
import { obtenerEntradaReporte } from "./reporte"

afterEach(() => cerrarSesion())

describe("datos del reporte", () => {
  it("el admin recibe la entrada lista para los PDF", async () => {
    await iniciarSesionComo("admin")
    const e = await obtenerEntradaReporte(supabaseNavegador(), "e-2027")
    expect(e.evento).toMatchObject({ nombre: "Noche de Orquestas 2027" })
    expect(e.evento.fechas).toMatch(/5 de feb.*6 de feb/)
    expect(e.criterios).toHaveLength(5)
    expect(e.grupos.find((g) => g.id === "g-09")).toMatchObject({ descalificada: true })
  })

  it("un jurado no puede generarlos", async () => {
    await iniciarSesionComo("atorres")
    await expect(obtenerEntradaReporte(supabaseNavegador(), "e-2027")).rejects.toMatchObject({ message: "not_allowed" })
  })
})
