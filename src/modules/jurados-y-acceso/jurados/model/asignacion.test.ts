import { describe, expect, it } from "vitest"
import { avisoComposicion, juradosSinAsignar } from "./asignacion"

const j = (id: string) => ({ id, nombre: id, usuario: id })

describe("asignación de jurados", () => {
  it("ofrece solo los que no están en el evento", () => {
    expect(juradosSinAsignar([j("a"), j("b"), j("c")], [j("b")]).map((x) => x.id)).toEqual(["a", "c"])
  })

  it("avisa si el jurado no tiene 5 personas", () => {
    expect(avisoComposicion(5)).toBeNull()
    expect(avisoComposicion(3)).toBe("El reglamento prevé 5 jurados; este evento tiene 3.")
  })
})
