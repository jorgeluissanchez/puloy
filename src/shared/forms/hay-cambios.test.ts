import { describe, expect, it } from "vitest"
import { FormApi } from "@tanstack/react-form"
import { hayCambios } from "./hay-cambios"

describe("hayCambios", () => {
  it("cambiar y deshacer vuelve a no tener cambios", () => {
    const formulario = new FormApi({ defaultValues: { nombre: "Salsa", orden: 3 } })
    formulario.mount()
    formulario.setFieldValue("nombre", "Salsa brava")
    expect(hayCambios(formulario.state.values, formulario.options.defaultValues)).toBe(true)
    formulario.setFieldValue("nombre", "Salsa")
    expect(formulario.state.isDirty).toBe(true)
    expect(hayCambios(formulario.state.values, formulario.options.defaultValues)).toBe(false)
  })

  it("normaliza espacios, vacíos, null y fechas", () => {
    expect(hayCambios({ a: " x ", b: "" }, { a: "x", b: null })).toBe(false)
    expect(hayCambios({ f: new Date("2027-02-01T00:00:00Z") }, { f: new Date("2027-02-01T00:00:00Z") })).toBe(false)
    expect(hayCambios({ n: 2 }, { n: 3 })).toBe(true)
  })
})
