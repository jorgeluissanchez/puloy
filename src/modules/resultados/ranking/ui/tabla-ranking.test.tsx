import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { TablaRanking } from "./tabla-ranking"

const categoria = {
  id: "c",
  nombre: "Salsa",
  puestos: [
    { grupoId: "a", nombre: "Orquesta A", puntaje: 90, jurados: 5, puesto: 1, empate: true },
    { grupoId: "b", nombre: "Orquesta B", puntaje: 90, jurados: 5, puesto: 1, empate: true },
    { grupoId: "c", nombre: "Orquesta C", puntaje: null, jurados: 0, puesto: null, empate: false },
  ],
}

describe("TablaRanking", () => {
  it("marca ganadoras y empates, con 2 decimales", () => {
    render(<TablaRanking categoria={categoria} conJurados />)
    const tabla = screen.getByRole("table", { name: "Ranking de Salsa" })
    expect(within(tabla).getAllByText("1.º (empate)")).toHaveLength(2)
    expect(within(tabla).getAllByText("Ganador")).toHaveLength(2)
    expect(within(tabla).getAllByText("90,00")).toHaveLength(2)
    expect(within(tabla).getByText("Sin calificar")).toBeInTheDocument()
    expect(within(tabla).getByRole("columnheader", { name: "Jurados" })).toBeInTheDocument()
  })

  it("sin la columna de jurados para el jurado", () => {
    render(<TablaRanking categoria={categoria} conJurados={false} />)
    expect(screen.queryByRole("columnheader", { name: "Jurados" })).toBeNull()
  })
})
