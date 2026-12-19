import { describe, expect, it } from "vitest"
import { enlaceActivo } from "./enlace-activo"

const hrefs = ["/admin", "/admin/jurados"]

describe("enlaceActivo", () => {
  it("marca solo la sección actual", () => {
    expect(enlaceActivo("/admin", hrefs)).toBe("/admin")
    expect(enlaceActivo("/admin/eventos/e-2027/programa", hrefs)).toBe("/admin")
    expect(enlaceActivo("/admin/jurados", hrefs)).toBe("/admin/jurados")
    expect(enlaceActivo("/admin/jurados/j-1", hrefs)).toBe("/admin/jurados")
    expect(enlaceActivo("/jurado", hrefs)).toBeUndefined()
  })
})
