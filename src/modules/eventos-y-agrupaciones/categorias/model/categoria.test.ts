import { describe, expect, it } from "vitest"
import { esquemaCategoria, puedeBorrarCategoria, siguienteOrden } from "./categoria"

describe("categorías", () => {
  it("exige nombre y orden entero", () => {
    const r = esquemaCategoria.safeParse({ nombre: " ", descripcion: "", orden: 1.5 })
    expect(r.error?.issues.map((i) => i.message)).toEqual(["Escribe el nombre de la categoría", "Usa un número entero"])
  })

  it("solo se borra si está vacía", () => {
    expect(puedeBorrarCategoria({ agrupaciones: 0 })).toBe(true)
    expect(puedeBorrarCategoria({ agrupaciones: 2 })).toBe(false)
  })

  it("propone el siguiente orden", () => {
    expect(siguienteOrden([{ orden: 1 }, { orden: 4 }])).toBe(5)
    expect(siguienteOrden([])).toBe(1)
  })
})
