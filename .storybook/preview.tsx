import type { Preview } from "@storybook/nextjs-vite"
import { clasesFuentes } from "../src/app/fuentes"
import "../src/app/globals.css"

const preview: Preview = {
  parameters: {
    layout: "padded",
    a11y: { test: "error" },
  },
  decorators: [
    (Historia) => (
      <div className={`${clasesFuentes} font-sans`}>
        <Historia />
      </div>
    ),
  ],
}

export default preview
