import { describe, expect, it } from "vitest"
import { parsearSelect } from "./select"

describe("parsearSelect", () => {
  it("sin select devuelve todas las columnas", () => {
    expect(parsearSelect(null)).toEqual([{ tipo: "todas" }])
  })

  it("interpreta columnas y embebidos con alias anidados", () => {
    expect(parsearSelect("id,category:categories(name),score_items(criterion_id,value)")).toEqual([
      { tipo: "columna", nombre: "id" },
      { tipo: "embebido", alias: "category", tabla: "categories", hijos: [{ tipo: "columna", nombre: "name" }] },
      {
        tipo: "embebido",
        alias: "score_items",
        tabla: "score_items",
        hijos: [
          { tipo: "columna", nombre: "criterion_id" },
          { tipo: "columna", nombre: "value" },
        ],
      },
    ])
  })
})
