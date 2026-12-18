import { describe, expect, it } from "vitest"
import { aMensajes } from "./errores"

describe("aMensajes", () => {
  it("acepta strings e issues de zod y descarta lo demás", () => {
    expect(aMensajes(["Obligatorio", { message: "Muy corto" }, null, 3])).toEqual([
      { message: "Obligatorio" },
      { message: "Muy corto" },
    ])
  })
})
