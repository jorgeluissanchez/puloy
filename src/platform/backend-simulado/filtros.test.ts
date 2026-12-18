import { describe, expect, it } from "vitest"
import { aplicarFiltros, aplicarOrden } from "./filtros"

const filas = [
  { id: "a", n: 2, borrado: null },
  { id: "b", n: 1, borrado: "x" },
  { id: "c", n: 3, borrado: null },
]

describe("aplicarFiltros", () => {
  it("eq, in, is.null y not.is.null", () => {
    expect(aplicarFiltros(filas, new URLSearchParams("id=eq.a")).map((f) => f.id)).toEqual(["a"])
    expect(aplicarFiltros(filas, new URLSearchParams("id=in.(a,c)")).map((f) => f.id)).toEqual(["a", "c"])
    expect(aplicarFiltros(filas, new URLSearchParams("borrado=is.null")).map((f) => f.id)).toEqual(["a", "c"])
    expect(aplicarFiltros(filas, new URLSearchParams("borrado=not.is.null")).map((f) => f.id)).toEqual(["b"])
  })

  it("ignora select y order", () => {
    expect(aplicarFiltros(filas, new URLSearchParams("select=id&order=n"))).toHaveLength(3)
  })
})

describe("aplicarOrden", () => {
  it("ordena por varias columnas y dirección", () => {
    expect(aplicarOrden(filas, "n.desc").map((f) => f.id)).toEqual(["c", "a", "b"])
  })
})
