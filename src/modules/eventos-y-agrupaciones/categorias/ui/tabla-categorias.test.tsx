import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { TablaCategorias } from "./tabla-categorias"

describe("TablaCategorias", () => {
  it("deshabilita Borrar en categorías con agrupaciones", () => {
    render(
      <TablaCategorias
        categorias={[
          { id: "1", nombre: "Salsa", descripcion: "", orden: 1, agrupaciones: 3 },
          { id: "2", nombre: "Champeta", descripcion: "", orden: 2, agrupaciones: 0 },
        ]}
        onEditar={vi.fn()}
        onBorrar={vi.fn()}
      />,
    )
    expect(screen.getByRole("button", { name: "Borrar Salsa" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Borrar Champeta" })).toBeEnabled()
  })
})
