import { describe, expect, it } from "vitest"
import { cambioDeImagen, medidasAjustadas, problemaDeImagen, TAMANO_MAXIMO_IMAGEN } from "./imagen-evento"

describe("imagen del evento", () => {
  it("acepta png, jpeg y webp de hasta 10 MB", () => {
    for (const type of ["image/png", "image/jpeg", "image/webp"])
      expect(problemaDeImagen({ type, size: 1000 })).toBeNull()
    expect(problemaDeImagen({ type: "image/png", size: TAMANO_MAXIMO_IMAGEN })).toBeNull()
  })

  it("rechaza otros tipos y lo que pasa de 10 MB", () => {
    expect(problemaDeImagen({ type: "application/pdf", size: 10 })).toMatch(/PNG, JPG o WEBP/)
    expect(problemaDeImagen({ type: "image/gif", size: 10 })).toMatch(/PNG, JPG o WEBP/)
    expect(problemaDeImagen({ type: "image/jpeg", size: TAMANO_MAXIMO_IMAGEN + 1 })).toMatch(/10 MB/)
  })

  it("reduce el lado mayor a 1600 px sin agrandar las pequeñas", () => {
    expect(medidasAjustadas(4000, 3000)).toEqual({ ancho: 1600, alto: 1200 })
    expect(medidasAjustadas(1200, 2400)).toEqual({ ancho: 800, alto: 1600 })
    expect(medidasAjustadas(800, 600)).toEqual({ ancho: 800, alto: 600 })
  })

  it("decide subir, quitar o nada", () => {
    const archivo = new File(["x"], "a.png", { type: "image/png" })
    expect(cambioDeImagen(null, { url: "blob:1", archivo })).toEqual({ tipo: "subir", archivo })
    expect(cambioDeImagen({ url: "https://f" }, null)).toEqual({ tipo: "quitar" })
    expect(cambioDeImagen({ url: "https://f" }, { url: "https://f" })).toBeNull()
    expect(cambioDeImagen(null, null)).toBeNull()
  })
})
