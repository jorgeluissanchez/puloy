import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { CapsulaFecha } from "@/shared/components/marca-carnaval"
import { razonDeContraste } from "./contraste"
import { paleta, parejasDeUso } from "./paleta"

function PaletaYTipografia() {
  return (
    <div className="grid max-w-3xl gap-8">
      <section className="grid gap-3">
        <h2>Paleta</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {Object.entries(paleta).map(([nombre, hex]) => (
            <figure key={nombre} className="grid gap-1">
              <div className="h-16 rounded-2xl border" style={{ background: hex }} />
              <figcaption className="text-sm">
                <strong className="capitalize">{nombre}</strong> <span className="tabular-nums">{hex}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section className="grid gap-2">
        <h2>Usos y contraste (AA ≥ 4,5)</h2>
        {parejasDeUso.map(({ uso, fondo, texto }) => (
          <div
            key={uso}
            className="flex items-center justify-between rounded-full px-4 py-2"
            style={{ background: fondo, color: texto }}
          >
            <span>{uso}</span>
            <span className="tabular-nums">{razonDeContraste(fondo, texto).toFixed(1)} : 1</span>
          </div>
        ))}
      </section>
      <section className="grid gap-3">
        <h2>Tipografía</h2>
        <p className="font-titulo text-display">Display · 78,33</p>
        <h1>Título h1 en Alegría</h1>
        <h2>Título h2 en Alegría</h2>
        <h3>Subtítulo h3 en Figtree</h3>
        <p>Cuerpo en Figtree 16 px, interlineado 1,5. Puntajes con cifras tabulares: 100,00 · 88,89.</p>
        <p className="text-sm">Pequeño 14 px</p>
        <p className="text-leyenda">Leyenda 12 px</p>
        <CapsulaFecha texto="FEB. 5 Y 6" />
      </section>
    </div>
  )
}

const meta = { title: "Marca/Paleta y tipografía", component: PaletaYTipografia } satisfies Meta<
  typeof PaletaYTipografia
>
export default meta

export const Completa: StoryObj<typeof meta> = {}
