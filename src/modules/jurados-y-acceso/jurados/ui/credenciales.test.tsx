import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { Credenciales } from "./credenciales"

describe("Credenciales", () => {
  it("muestra usuario y contraseña y los copia al portapapeles", async () => {
    const usuario = userEvent.setup()
    const escribir = vi.spyOn(navigator.clipboard, "writeText")
    render(<Credenciales credenciales={{ usuario: "gnunez", contrasena: "Abc23456xyzQ" }} onListo={() => {}} />)
    expect(screen.getByText("gnunez")).toBeInTheDocument()
    expect(screen.getByText("Abc23456xyzQ")).toBeInTheDocument()
    await usuario.click(screen.getByRole("button", { name: "Copiar todo" }))
    expect(escribir).toHaveBeenCalledWith("Usuario: gnunez\nContraseña: Abc23456xyzQ")
    expect(screen.getByRole("button", { name: "Copiado" })).toBeInTheDocument()
  })
})
