import { describe, expect, it } from "vitest"
import { calcularPuntaje, notasCompletas, type Criterio } from "./puntaje"

const criterios: Criterio[] = [
  { id: "a", nombre: "Acoplamiento y ejecución musical", descripcion: "", peso: 25, orden: 1 },
  { id: "v", nombre: "Destreza vocal", descripcion: "", peso: 25, orden: 2 },
  { id: "o", nombre: "Originalidad y creatividad", descripcion: "", peso: 20, orden: 3 },
  { id: "p", nombre: "Puesta en escena", descripcion: "", peso: 15, orden: 4 },
  { id: "x", nombre: "Aceptación del público", descripcion: "", peso: 15, orden: 5 },
]

describe("calcularPuntaje", () => {
  it("todo en 9 da 100", () => {
    expect(calcularPuntaje(criterios, { a: 9, v: 9, o: 9, p: 9, x: 9 })).toBe(100)
  })

  it("todo en 0 da 0", () => {
    expect(calcularPuntaje(criterios, { a: 0, v: 0, o: 0, p: 0, x: 0 })).toBe(0)
  })

  it("es Σ(nota × peso) / 9 redondeado a 2 decimales", () => {
    // (7·25 + 8·25 + 6·20 + 9·15 + 5·15) / 9 = 705 / 9 = 78,333…
    expect(calcularPuntaje(criterios, { a: 7, v: 8, o: 6, p: 9, x: 5 })).toBe(78.33)
  })

  it("redondea a 2 decimales", () => {
    // (1·25 + 1·15) / 9 = 4,444…
    expect(calcularPuntaje(criterios, { a: 1, v: 0, o: 0, p: 1, x: 0 })).toBe(4.44)
  })

  it("en vivo: los criterios sin nota cuentan como 0", () => {
    expect(calcularPuntaje(criterios, { a: 9 })).toBe(25)
  })
})

describe("notasCompletas", () => {
  it("exige una nota por criterio", () => {
    expect(notasCompletas(criterios, { a: 1, v: 2, o: 3, p: 4 })).toBe(false)
    expect(notasCompletas(criterios, { a: 1, v: 2, o: 3, p: 4, x: 0 })).toBe(true)
  })
})
