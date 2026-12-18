import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { razonDeContraste } from "./contraste"
import { paleta, parejasDeUso } from "./paleta"

describe("razonDeContraste", () => {
  it("blanco sobre negro es 21:1", () => {
    expect(razonDeContraste("#FFFFFF", "#000000")).toBeCloseTo(21, 0)
  })
})

describe("paleta de marca", () => {
  it.each(parejasDeUso)("$uso pasa AA (4.5:1)", ({ fondo, texto }) => {
    expect(razonDeContraste(fondo, texto)).toBeGreaterThanOrEqual(4.5)
  })

  it("texto blanco sobre Alegría NO pasa AA: por eso va Institucional", () => {
    expect(razonDeContraste(paleta.alegria, "#FFFFFF")).toBeLessThan(4.5)
  })

  it("globals.css declara los mismos hex", () => {
    const css = readFileSync("src/app/globals.css", "utf8").toLowerCase()
    for (const hex of Object.values(paleta)) expect(css).toContain(hex.toLowerCase())
  })
})
