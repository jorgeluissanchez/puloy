import { describe, expect, it } from "vitest"
import { banderinesLlenos } from "./medidor-guirnalda"

describe("banderinesLlenos", () => {
  it("con algo de avance siempre hay uno; proporcional y con tope", () => {
    expect(banderinesLlenos(0)).toBe(0)
    expect(banderinesLlenos(6)).toBe(1)
    expect(banderinesLlenos(50)).toBe(6)
    expect(banderinesLlenos(100)).toBe(11)
  })
})
