import { describe, expect, it } from "vitest"
import {
  agruparPorCategoria,
  agruparPorNoche,
  ordenarPorNocheYOrden,
  siguientePorCalificar,
  type AgrupacionDelJurado,
} from "./orden"

const a = (id: string, noche: string, orden: number, categoria = "salsa", ordenCategoria = 1): AgrupacionDelJurado => ({
  id,
  nombre: id,
  noche,
  orden,
  categoria: { id: categoria, nombre: categoria, orden: ordenCategoria },
  estado: "pendiente",
})

describe("ordenarPorNocheYOrden", () => {
  it("primero la noche, luego el orden", () => {
    const lista = [a("x", "2027-02-06", 1), a("y", "2027-02-05", 9), a("z", "2027-02-05", 2)]
    expect(ordenarPorNocheYOrden(lista).map((g) => g.id)).toEqual(["z", "y", "x"])
  })
})

describe("agrupar", () => {
  const lista = [
    a("x", "2027-02-06", 3, "merengue", 2),
    a("y", "2027-02-05", 1),
    a("z", "2027-02-05", 2, "merengue", 2),
  ]

  it("por noche con su título", () => {
    const secciones = agruparPorNoche(lista, (n) => `Noche ${n}`)
    expect(secciones.map((s) => [s.titulo, s.agrupaciones.map((g) => g.id)])).toEqual([
      ["Noche 2027-02-05", ["y", "z"]],
      ["Noche 2027-02-06", ["x"]],
    ])
  })

  it("por categoría en el orden de la categoría", () => {
    expect(agruparPorCategoria(lista).map((s) => [s.titulo, s.agrupaciones.map((g) => g.id)])).toEqual([
      ["salsa", ["y"]],
      ["merengue", ["z", "x"]],
    ])
  })
})

describe("siguientePorCalificar", () => {
  it("salta enviadas y descalificadas, acepta anuladas y respeta el orden de salida", () => {
    const lista = [
      { ...a("c", "2027-02-06", 1) },
      { ...a("b", "2027-02-05", 2), estado: "anulada" as const },
      { ...a("x", "2027-02-05", 1), estado: "enviada" as const },
      { ...a("d", "2027-02-05", 3), estado: "descalificada" as const },
    ]
    expect(siguientePorCalificar(lista)?.id).toBe("b")
    expect(siguientePorCalificar(lista, "b")?.id).toBe("c")
  })

  it("sin pendientes no hay siguiente", () => {
    expect(siguientePorCalificar([{ ...a("x", "2027-02-05", 1), estado: "enviada" }])).toBeUndefined()
  })
})
