import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { Criterio } from "../model/puntaje"
import { FormCalificacion } from "./form-calificacion"

const criterios: Criterio[] = [
  { id: "a", nombre: "Acoplamiento y ejecución musical", descripcion: "Ayuda A", peso: 25, orden: 1 },
  { id: "v", nombre: "Destreza vocal", descripcion: "Ayuda V", peso: 25, orden: 2 },
  { id: "o", nombre: "Originalidad y creatividad", descripcion: "", peso: 20, orden: 3 },
  { id: "p", nombre: "Puesta en escena", descripcion: "", peso: 15, orden: 4 },
  { id: "x", nombre: "Aceptación del público", descripcion: "", peso: 15, orden: 5 },
]

async function elegir(usuario: ReturnType<typeof userEvent.setup>, criterio: string, nota: number) {
  await usuario.click(
    within(await screen.findByRole("radiogroup", { name: criterio })).getByRole("radio", { name: String(nota) }),
  )
}

async function llenarTodo(usuario: ReturnType<typeof userEvent.setup>) {
  // Un criterio por pantalla: tras sellar la nota entra el siguiente.
  for (const c of criterios) await elegir(usuario, c.nombre, 9)
}

describe("FormCalificacion", () => {
  it("muestra la ayuda de cada criterio y el total en vivo", async () => {
    const usuario = userEvent.setup()
    render(<FormCalificacion criterios={criterios} onEnviar={vi.fn()} />)
    expect(screen.getByText("Ayuda A")).toBeInTheDocument()
    expect(screen.getByLabelText("Puntaje")).toHaveTextContent("0.00")

    await elegir(usuario, "Acoplamiento y ejecución musical", 9)

    expect(screen.getByLabelText("Puntaje")).toHaveTextContent("25.00")
  })

  it("sin todas las notas muestra el error por criterio y no abre la confirmación", async () => {
    const usuario = userEvent.setup()
    render(<FormCalificacion criterios={criterios} onEnviar={vi.fn()} />)

    await usuario.click(screen.getByRole("button", { name: "Revisar y enviar" }))

    expect(await screen.findByText("Elige una nota para Destreza vocal")).toBeInTheDocument()
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
  })

  it("si penaliza exige el motivo", async () => {
    const usuario = userEvent.setup()
    render(<FormCalificacion criterios={criterios} onEnviar={vi.fn()} />)
    await llenarTodo(usuario)
    await usuario.click(await screen.findByRole("switch"))

    await usuario.click(screen.getByRole("button", { name: "Revisar y enviar" }))

    expect(await screen.findByText("Escribe el motivo de la penalización")).toBeInTheDocument()
  })

  it("confirma antes de enviar y manda los valores validados", async () => {
    const onEnviar = vi.fn().mockResolvedValue("id")
    const usuario = userEvent.setup()
    render(<FormCalificacion criterios={criterios} onEnviar={onEnviar} />)
    await llenarTodo(usuario)

    await usuario.click(screen.getByRole("button", { name: "Revisar y enviar" }))
    const dialogo = await screen.findByRole("alertdialog")
    expect(dialogo).toHaveTextContent("100.00")
    await usuario.click(within(dialogo).getByRole("button", { name: "Enviar calificación" }))

    await waitFor(() =>
      expect(onEnviar).toHaveBeenCalledWith({ notas: { a: 9, v: 9, o: 9, p: 9, x: 9 }, penalizada: false, motivo: "" }),
    )
  })

  it("muestra en español el error que devuelve la base", async () => {
    const onEnviar = vi.fn().mockRejectedValue({ message: "scoring_disabled" })
    const usuario = userEvent.setup()
    render(<FormCalificacion criterios={criterios} onEnviar={onEnviar} />)
    await llenarTodo(usuario)
    await usuario.click(screen.getByRole("button", { name: "Revisar y enviar" }))
    await usuario.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Enviar calificación" }),
    )

    expect(await screen.findByRole("alert")).toHaveTextContent("La calificación de este evento está cerrada.")
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument()
  })

  it("si falla la red conserva las notas y permite reintentar", async () => {
    const onEnviar = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce("id")
    const usuario = userEvent.setup()
    render(<FormCalificacion criterios={criterios} onEnviar={onEnviar} />)
    await llenarTodo(usuario)
    await usuario.click(screen.getByRole("button", { name: "Revisar y enviar" }))
    await usuario.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Enviar calificación" }),
    )

    expect(await screen.findByRole("alert")).toHaveTextContent("No hay conexión con el servidor")
    expect(screen.getByText(/^No se envió la calificación\. No hay conexión/)).toBeInTheDocument()
    expect(screen.getByLabelText("Puntaje")).toHaveTextContent("100.00")
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }))

    await waitFor(() => expect(onEnviar).toHaveBeenCalledTimes(2))
    expect(await screen.findByText("Calificación enviada.")).toBeInTheDocument()
  })

  it("con la sesión vencida ofrece volver a entrar", async () => {
    const onEnviar = vi.fn().mockRejectedValue({ code: "PGRST301", message: "JWT expired" })
    const usuario = userEvent.setup()
    render(<FormCalificacion criterios={criterios} onEnviar={onEnviar} />)
    await llenarTodo(usuario)
    await usuario.click(screen.getByRole("button", { name: "Revisar y enviar" }))
    await usuario.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Enviar calificación" }),
    )

    expect(await screen.findByRole("link", { name: "Volver a entrar" })).toHaveAttribute("href", "/login")
  })
})

describe("FormCalificacion por pasos", () => {
  it("al elegir una nota pasa al siguiente criterio y el último lleva a revisar", async () => {
    const usuario = userEvent.setup()
    render(<FormCalificacion criterios={criterios} onEnviar={vi.fn()} />)
    expect(screen.getAllByRole("radiogroup")).toHaveLength(1)
    await elegir(usuario, criterios[0]!.nombre, 7)
    expect(await screen.findByRole("radiogroup", { name: "Destreza vocal" })).toBeInTheDocument()
    await usuario.click(screen.getByRole("button", { name: "Anterior" }))
    expect(await screen.findByRole("radiogroup", { name: criterios[0]!.nombre })).toBeInTheDocument()
    await usuario.click(screen.getByRole("button", { name: "Ir a revisar" }))
    expect(await screen.findByRole("heading", { name: "Revisar y enviar" })).toBeInTheDocument()
  })
})
