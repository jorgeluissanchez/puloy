import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { FormDescalificacion } from "./form-descalificacion"

describe("FormDescalificacion", () => {
  it("no se envía sin motivo y lo envía recortado", async () => {
    const onDescalificar = vi.fn().mockResolvedValue(undefined)
    const u = userEvent.setup()
    render(<FormDescalificacion onDescalificar={onDescalificar} />)
    await u.type(screen.getByLabelText("Motivo de la descalificación"), "  ")
    // Solo espacios no cuenta como cambio: el botón sigue deshabilitado.
    expect(screen.getByRole("button", { name: "Descalificar" })).toBeDisabled()
    await u.type(screen.getByLabelText("Motivo de la descalificación"), "Fuera de tiempo ")
    await u.click(screen.getByRole("button", { name: "Descalificar" }))
    await waitFor(() => expect(onDescalificar).toHaveBeenCalledWith("Fuera de tiempo"))
  })
})
