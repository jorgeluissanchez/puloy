import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { BotonSello } from "./boton-sello"

describe("BotonSello", () => {
  it("en reposo muestra su texto y es un botón", () => {
    render(<BotonSello>Entrar</BotonSello>)
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled()
  })

  it("cargando: se deshabilita, avisa ocupado y cambia el texto", () => {
    render(
      <BotonSello cargando textoCargando="Entrando…">
        Entrar
      </BotonSello>,
    )
    const boton = screen.getByRole("button", { name: "Entrando…" })
    expect(boton).toBeDisabled()
    expect(boton).toHaveAttribute("aria-busy", "true")
  })
})
