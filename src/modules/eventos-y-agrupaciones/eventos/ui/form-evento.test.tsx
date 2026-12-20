import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { FormEvento } from "./form-evento"

describe("FormEvento", () => {
  it("valida las fechas y no envía", async () => {
    const onGuardar = vi.fn()
    const u = userEvent.setup()
    render(<FormEvento onGuardar={onGuardar} />)
    await u.type(screen.getByLabelText("Nombre"), "Noche")
    await u.type(screen.getByLabelText("Inicio"), "06022027")
    await u.type(screen.getByLabelText("Fin"), "05022027")
    await u.type(screen.getByLabelText("Lugar"), "Barranquilla")
    await u.click(screen.getByRole("button", { name: "Crear evento" }))
    expect(await screen.findByText("La fecha de fin no puede ser anterior a la de inicio")).toBeInTheDocument()
    expect(onGuardar).not.toHaveBeenCalled()
  })

  it("envía el evento validado", async () => {
    const onGuardar = vi.fn().mockResolvedValue(undefined)
    const u = userEvent.setup()
    render(<FormEvento onGuardar={onGuardar} />)
    await u.type(screen.getByLabelText("Nombre"), "Noche")
    await u.type(screen.getByLabelText("Inicio"), "05022027")
    await u.type(screen.getByLabelText("Fin"), "06022027")
    await u.type(screen.getByLabelText("Lugar"), "Barranquilla")
    await u.click(screen.getByRole("button", { name: "Crear evento" }))
    await waitFor(() =>
      expect(onGuardar).toHaveBeenCalledWith(
        {
          nombre: "Noche",
          inicio: "2027-02-05",
          fin: "2027-02-06",
          lugar: "Barranquilla",
          descripcion: "",
        },
        null,
      ),
    )
  })

  it("muestra el error traducido de la base", async () => {
    const u = userEvent.setup()
    render(
      <FormEvento
        inicial={{ nombre: "N", inicio: "2027-02-05", fin: "2027-02-06", lugar: "B", descripcion: "" }}
        textoGuardar="Guardar"
        onGuardar={vi.fn().mockRejectedValue({ message: 'violates check constraint "events_dates_check"' })}
      />,
    )
    await u.type(screen.getByLabelText("Lugar"), "x")
    await u.click(screen.getByRole("button", { name: "Guardar" }))
    expect(await screen.findByText("La fecha de fin no puede ser anterior a la de inicio.")).toBeInTheDocument()
  })
})
