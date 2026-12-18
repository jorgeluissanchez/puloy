import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { InsigniaEstado } from "./insignia-estado"

function Estados() {
  return (
    <div className="flex flex-wrap gap-2">
      <InsigniaEstado estado="pendiente" />
      <InsigniaEstado estado="enviada" />
      <InsigniaEstado estado="anulada" />
      <InsigniaEstado estado="descalificada" />
    </div>
  )
}

const meta = { title: "Evaluación/Estados de agrupación", component: Estados } satisfies Meta<typeof Estados>
export default meta

export const Todos: StoryObj<typeof meta> = {}
