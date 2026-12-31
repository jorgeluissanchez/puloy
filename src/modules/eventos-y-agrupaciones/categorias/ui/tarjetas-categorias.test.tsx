// @vitest-environment jsdom
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { TarjetasCategorias } from "./tarjetas-categorias"

const categorias = [
  { id: "1", nombre: "Salsa", descripcion: "", orden: 1, agrupaciones: 3 },
  { id: "2", nombre: "Champeta", descripcion: "", orden: 2, agrupaciones: 0 },
]

describe("TarjetasCategorias", () => {
  it("deshabilita Borrar en categorías con agrupaciones y Subir en la primera", async () => {
    const u = userEvent.setup()
    render(
      <TarjetasCategorias
        categorias={categorias}
        onEditar={vi.fn()}
        onBorrar={vi.fn()}
        onMover={vi.fn()}
        onAgregar={vi.fn()}
      />,
    )
    await u.click(screen.getByRole("button", { name: "Acciones de Salsa" }))
    expect(await screen.findByRole("menuitem", { name: /Borrar/ })).toHaveAttribute("aria-disabled", "true")
    expect(screen.getByRole("menuitem", { name: "Subir en el orden" })).toHaveAttribute("aria-disabled", "true")
  })

  it("muestra la tarjeta para agregar al final", async () => {
    const onAgregar = vi.fn()
    render(
      <TarjetasCategorias
        categorias={categorias}
        onEditar={vi.fn()}
        onBorrar={vi.fn()}
        onMover={vi.fn()}
        onAgregar={onAgregar}
      />,
    )
    await userEvent.click(screen.getByRole("button", { name: "Agregar categoría" }))
    expect(onAgregar).toHaveBeenCalled()
  })
})
