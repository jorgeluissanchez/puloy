import { describe, expect, it } from "vitest"
import { clienteSupabaseComo } from "@/test/sesion"
import { obtenerEntradaReporte } from "./reporte"

describe("datos del reporte", () => {
  it("el admin recibe la entrada lista para los PDF", async () => {
    const e = await obtenerEntradaReporte(await clienteSupabaseComo("admin"), "e-2027")
    expect(e.evento).toMatchObject({ nombre: "Noche de Orquestas 2027" })
    expect(e.evento.fechas).toMatch(/5 de feb.*6 de feb/)
    expect(e.criterios).toHaveLength(5)
    expect(e.grupos.find((g) => g.id === "g-09")).toMatchObject({ descalificada: true })
  })

  it("un jurado no puede generarlos", async () => {
    await expect(obtenerEntradaReporte(await clienteSupabaseComo("atorres"), "e-2027")).rejects.toMatchObject({
      message: "not_allowed",
    })
  })
})
