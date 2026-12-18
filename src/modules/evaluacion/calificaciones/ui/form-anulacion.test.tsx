import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { FormAnulacion } from "./form-anulacion"

describe("FormAnulacion", () => {
  it("exige el motivo y lo manda sin espacios sobrantes", async () => {
    const usuario = userEvent.setup()
    const onAnular = vi.fn().mockResolvedValue(undefined)
    render(<FormAnulacion onAnular={onAnular} />)
    await usuario.type(screen.getByLabelText("Motivo de la anulación"), "   ")
    await usuario.click(screen.getByRole("button", { name: "Anular calificación" }))
    expect(await screen.findByText("Escribe el motivo de la anulación")).toBeInTheDocument()
    expect(onAnular).not.toHaveBeenCalled()
    await usuario.type(screen.getByLabelText("Motivo de la anulación"), "Error de digitación ")
    await usuario.click(screen.getByRole("button", { name: "Anular calificación" }))
    expect(onAnular).toHaveBeenCalledWith("Error de digitación")
  })
})
