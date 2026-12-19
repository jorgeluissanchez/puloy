import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { Puesto } from "../model/ranking"
import { TablaRanking } from "./tabla-ranking"

const p = (grupoId: string, puntaje: number | null, puesto: number | null, empate = false, jurados = 5): Puesto => ({
  grupoId,
  nombre: `Orquesta ${grupoId.toUpperCase()}`,
  puntaje,
  jurados: puntaje === null ? 0 : jurados,
  puesto,
  empate,
})
const cat = (...puestos: Puesto[]) => ({ id: "c", nombre: "Salsa", puestos })

describe("TablaRanking", () => {
  it("sin calificaciones: sin tabla, tarjeta compacta con las que faltan", () => {
    render(<TablaRanking categoria={cat(p("a", null, null), p("b", null, null))} conJurados />)
    expect(screen.queryByRole("table")).toBeNull()
    expect(screen.getByText("Aún sin calificaciones")).toBeInTheDocument()
    expect(screen.getByText(/Faltan 2 agrupaciones: Orquesta A, Orquesta B/)).toBeInTheDocument()
  })

  it("parcial: las calificadas en la tabla y las demás en «Por calificar»", () => {
    render(<TablaRanking categoria={cat(p("a", 80, 1), p("b", null, null), p("c", null, null))} conJurados />)
    const tabla = screen.getByRole("table", { name: "Ranking de Salsa" })
    expect(within(tabla).getAllByRole("row")).toHaveLength(2)
    expect(within(tabla).queryByText("Sin calificar")).toBeNull()
    expect(screen.getByText("Por calificar:").parentElement).toHaveTextContent("Por calificar: Orquesta B, Orquesta C")
  })

  it("sin empate: una sola ganadora, trofeo sutil y «2 de 5» jurados", () => {
    render(<TablaRanking categoria={cat(p("a", 90, 1, false, 2), p("b", 80, 2))} conJurados totalJurados={5} />)
    expect(screen.getByText("Ganadora · Salsa")).toBeInTheDocument()
    const tabla = screen.getByRole("table")
    expect(within(tabla).getByLabelText("Primer puesto")).toBeInTheDocument()
    expect(within(tabla).queryByText("Ganador")).toBeNull()
    expect(within(tabla).queryByText("Empate")).toBeNull()
    expect(within(tabla).getByRole("columnheader", { name: "Jurados que calificaron" })).toBeInTheDocument()
    expect(within(tabla).getByText("2 de 5")).toBeInTheDocument()
  })

  it("empate en 1.º: la franja lo dice una vez, con el puntaje una vez y la nota del reglamento", () => {
    render(<TablaRanking categoria={cat(p("a", 90, 1, true), p("b", 90, 1, true), p("c", 70, 3))} conJurados />)
    expect(screen.getByText("Empate en el primer puesto · Salsa")).toBeInTheDocument()
    expect(screen.getByText("Orquesta A y Orquesta B")).toBeInTheDocument()
    expect(screen.getByText("El reglamento no define desempate; decide la organización.")).toBeInTheDocument()
    const tabla = screen.getByRole("table")
    expect(within(tabla).getAllByText("Empate")).toHaveLength(2)
    expect(within(tabla).getAllByText("1.º")).toHaveLength(2)
    expect(within(tabla).getByText("3.º")).toBeInTheDocument()
  })

  it("empate en otro puesto: «2.º» repetido con la etiqueta y sin nota de desempate", () => {
    render(<TablaRanking categoria={cat(p("a", 90, 1), p("b", 80, 2, true), p("c", 80, 2, true))} conJurados={false} />)
    const tabla = screen.getByRole("table")
    expect(within(tabla).getAllByText("2.º")).toHaveLength(2)
    expect(within(tabla).getAllByText("Empate")).toHaveLength(2)
    expect(screen.getByText("Ganadora · Salsa")).toBeInTheDocument()
    expect(screen.queryByText(/desempate/)).toBeNull()
    expect(screen.queryByRole("columnheader", { name: /Jurados/ })).toBeNull()
  })
})
