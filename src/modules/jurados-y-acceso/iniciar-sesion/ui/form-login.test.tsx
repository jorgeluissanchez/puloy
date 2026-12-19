import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { FormLogin } from "./form-login"

describe("FormLogin", () => {
  it("valida campos vacíos", async () => {
    const onEntrar = vi.fn()
    render(<FormLogin onEntrar={onEntrar} />)
    await userEvent.setup().click(screen.getByRole("button", { name: "Entrar" }))
    expect(await screen.findByText("Escribe tu usuario")).toBeInTheDocument()
    expect(onEntrar).not.toHaveBeenCalled()
  })

  it("muestra un error genérico si falla", async () => {
    const usuario = userEvent.setup()
    render(<FormLogin onEntrar={vi.fn().mockRejectedValue(new Error("x"))} />)
    await usuario.type(screen.getByLabelText("Usuario"), "admin")
    await usuario.type(screen.getByLabelText("Contraseña"), "mala")
    await usuario.click(screen.getByRole("button", { name: "Entrar" }))
    expect(await screen.findByText(/^Usuario o contraseña incorrectos\./)).toBeInTheDocument()
  })

  it("envía las credenciales", async () => {
    const onEntrar = vi.fn().mockResolvedValue(undefined)
    const usuario = userEvent.setup()
    render(<FormLogin onEntrar={onEntrar} />)
    await usuario.type(screen.getByLabelText("Usuario"), "atorres")
    await usuario.type(screen.getByLabelText("Contraseña"), "x")
    await usuario.click(screen.getByRole("button", { name: "Entrar" }))
    await waitFor(() => expect(onEntrar).toHaveBeenCalledWith({ usuario: "atorres", contrasena: "x" }))
  })
})
