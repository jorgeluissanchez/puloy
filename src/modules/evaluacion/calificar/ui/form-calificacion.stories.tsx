import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, fn, userEvent, within } from "storybook/test"
import type { Criterio } from "../model/puntaje"
import { FormCalificacion } from "./form-calificacion"

const criterios: Criterio[] = [
  {
    id: "a",
    nombre: "Acoplamiento y ejecución musical",
    descripcion: "Interpretación coordinada y conjunta.",
    peso: 25,
    orden: 1,
  },
  {
    id: "v",
    nombre: "Destreza vocal",
    descripcion: "Afinación, calidad y expresión.",
    peso: 25,
    orden: 2,
  },
  {
    id: "o",
    nombre: "Originalidad y creatividad",
    descripcion: "Arreglos e identidad propia.",
    peso: 20,
    orden: 3,
  },
  {
    id: "p",
    nombre: "Puesta en escena",
    descripcion: "Espectáculo, presencia y vestuario.",
    peso: 15,
    orden: 4,
  },
  {
    id: "x",
    nombre: "Aceptación del público",
    descripcion: "Conexión y respuesta del público.",
    peso: 15,
    orden: 5,
  },
]

const meta = {
  title: "Evaluación/Formulario de calificación",
  component: FormCalificacion,
  args: { criterios, onEnviar: fn(async () => "id") },
  parameters: { viewport: { defaultViewport: "mobile1" } },
} satisfies Meta<typeof FormCalificacion>
export default meta

type Historia = StoryObj<typeof meta>

export const Vacio: Historia = {}

export const TotalEnVivo: Historia = {
  play: async ({ canvasElement }) => {
    const lienzo = within(canvasElement)
    await userEvent.click(
      within(
        lienzo.getByRole("radiogroup", {
          name: "Acoplamiento y ejecución musical",
        }),
      ).getByRole("radio", { name: "9" }),
    )
    await expect(lienzo.getByLabelText("Puntaje")).toHaveTextContent("25.00")
  },
}
