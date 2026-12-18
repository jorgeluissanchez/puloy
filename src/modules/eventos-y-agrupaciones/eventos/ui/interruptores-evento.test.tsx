import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { InterruptoresEvento } from "./interruptores-evento"

describe("InterruptoresEvento", () => {
  it("pide confirmación antes de cerrar la calificación", async () => {
    const onCambiar = vi.fn().mockResolvedValue(undefined)
    const u = userEvent.setup()
    render(<InterruptoresEvento calificacionHabilitada rankingPublicado={false} onCambiar={onCambiar} />)

    await u.click(screen.getByRole("switch", { name: "Calificación habilitada" }))
    const dialogo = await screen.findByRole("alertdialog")
    expect(dialogo).toHaveTextContent("¿Cerrar la calificación?")
    expect(onCambiar).not.toHaveBeenCalled()

    await u.click(within(dialogo).getByRole("button", { name: "Cerrar calificación" }))
    await waitFor(() => expect(onCambiar).toHaveBeenCalledWith("calificacion", false))
  })

  it("cancelar no cambia nada", async () => {
    const onCambiar = vi.fn()
    const u = userEvent.setup()
    render(<InterruptoresEvento calificacionHabilitada={false} rankingPublicado={false} onCambiar={onCambiar} />)
    await u.click(screen.getByRole("switch", { name: "Ranking publicado" }))
    await u.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Cancelar" }))
    expect(onCambiar).not.toHaveBeenCalled()
  })
})
