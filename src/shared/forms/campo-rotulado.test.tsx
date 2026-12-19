import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { z } from "zod"
import { useFormulario } from "./index"

function Prueba() {
  const formulario = useFormulario({
    defaultValues: { usuario: "", clave: "" },
    validators: { onSubmit: z.object({ usuario: z.string().min(1, "Escribe tu usuario"), clave: z.string() }) },
  })
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void formulario.handleSubmit()
      }}
    >
      <formulario.AppField name="usuario">{(c) => <c.CampoRotulado etiqueta="Usuario" />}</formulario.AppField>
      <formulario.AppField name="clave">
        {(c) => <c.CampoRotulado etiqueta="Contraseña" tipo="password" />}
      </formulario.AppField>
      <button type="submit">Entrar</button>
    </form>
  )
}

describe("CampoRotulado", () => {
  it("tiene etiqueta real y muestra el error escrito ligado al campo", async () => {
    render(<Prueba />)
    await userEvent.setup().click(screen.getByRole("button", { name: "Entrar" }))
    const campo = screen.getByLabelText("Usuario")
    expect(campo).toHaveAttribute("aria-invalid", "true")
    expect(await screen.findByText("Escribe tu usuario")).toHaveAttribute("id", campo.getAttribute("aria-describedby"))
  })

  it("la contraseña se puede mostrar y ocultar", async () => {
    const usuario = userEvent.setup()
    render(<Prueba />)
    const clave = screen.getByLabelText("Contraseña")
    expect(clave).toHaveAttribute("type", "password")
    await usuario.click(screen.getByRole("button", { name: "Mostrar lo escrito" }))
    expect(clave).toHaveAttribute("type", "text")
    expect(screen.getByRole("button", { name: "Ocultar lo escrito" })).toHaveAttribute("aria-pressed", "true")
  })
})
