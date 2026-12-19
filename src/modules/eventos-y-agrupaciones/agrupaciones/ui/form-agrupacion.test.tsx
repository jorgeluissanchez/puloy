import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { FormAgrupacion } from "./form-agrupacion"

const categorias = [
  { valor: "salsa", etiqueta: "Salsa" },
  { valor: "merengue", etiqueta: "Merengue" },
]
const noches = [
  { valor: "2027-02-05", etiqueta: "Viernes 5" },
  { valor: "2027-02-06", etiqueta: "Sábado 6" },
]
const vacio = {
  nombre: "",
  categoriaId: "",
  noche: "",
  orden: 3,
  integrantes: null,
  representanteNombre: "",
  representanteCorreo: "",
  representanteTelefono: "",
}

describe("FormAgrupacion", () => {
  it("crea una agrupación con categoría y noche", async () => {
    const onGuardar = vi.fn().mockResolvedValue(undefined)
    const u = userEvent.setup()
    render(<FormAgrupacion inicial={vacio} categorias={categorias} noches={noches} onGuardar={onGuardar} />)
    await u.type(screen.getByLabelText("Nombre"), "Orquesta Nueva")
    await u.click(screen.getByLabelText("Categoría"))
    await u.click(await screen.findByRole("option", { name: "Merengue" }))
    await u.click(screen.getByLabelText("Noche de presentación"))
    await u.click(await screen.findByRole("option", { name: "Sábado 6" }))
    await u.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(onGuardar).toHaveBeenCalledWith(
        expect.objectContaining({ nombre: "Orquesta Nueva", categoriaId: "merengue", noche: "2027-02-06", orden: 3 }),
      ),
    )
  })

  it("con calificaciones la categoría queda fija", () => {
    render(
      <FormAgrupacion
        inicial={{ ...vacio, categoriaId: "salsa" }}
        categorias={categorias}
        noches={noches}
        categoriaFija
        onGuardar={vi.fn()}
      />,
    )
    expect(screen.queryByRole("option", { name: "Merengue" })).not.toBeInTheDocument()
    expect(screen.getByText("Fija: la agrupación ya tiene calificaciones.")).toBeInTheDocument()
  })

  it("muestra la referencia del reglamento para integrantes", async () => {
    const u = userEvent.setup()
    render(<FormAgrupacion inicial={vacio} categorias={categorias} noches={noches} onGuardar={vi.fn()} />)
    await u.type(screen.getByLabelText("Integrantes (opcional)"), "30")
    expect(screen.getByText(/Supera los 26 del reglamento/)).toBeInTheDocument()
  })
})
