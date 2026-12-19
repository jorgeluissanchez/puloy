import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { NOTA_EMPATE, type Puesto } from "../model/ranking"
import { PodioCategoria } from "./podio-categoria"

const p = (grupoId: string, puntaje: number | null, puesto: number | null, empate = false, jurados = 5): Puesto => ({
  grupoId,
  nombre: `Orquesta ${grupoId.toUpperCase()}`,
  puntaje,
  jurados: puntaje === null ? 0 : jurados,
  puesto,
  empate,
})
const cat = (...puestos: Puesto[]) => ({ id: "c", nombre: "Salsa", puestos })

describe("PodioCategoria", () => {
  it("sin calificaciones: estado vacío y las que faltan como fichas", () => {
    render(<PodioCategoria categoria={cat(p("a", null, null), p("b", null, null))} conJurados />)
    expect(screen.getByText("Aún sin calificaciones")).toBeInTheDocument()
    expect(screen.getByText("Faltan 2 agrupaciones")).toBeInTheDocument()
    expect(screen.getByText("Orquesta A")).toBeInTheDocument()
  })

  it("la ganadora aparece una sola vez, con su puntaje y el collar de jurados", () => {
    render(
      <PodioCategoria
        categoria={cat(p("a", 90, 1, false, 2), p("b", 80, 2), p("c", null, null))}
        conJurados
        totalJurados={5}
      />,
    )
    expect(screen.getByText("Ganadora")).toBeInTheDocument()
    expect(screen.getAllByText("Orquesta A")).toHaveLength(1)
    expect(screen.getByText("2 de 5")).toBeInTheDocument()
    expect(within(screen.getByRole("list", { name: "Siguientes puestos" })).getByText("2.º")).toBeInTheDocument()
    expect(screen.getByText("Orquesta C")).toBeInTheDocument()
  })

  it("empate en 1.º: lo dice una vez con la nota del reglamento", () => {
    render(
      <PodioCategoria categoria={cat(p("a", 90, 1, true), p("b", 90, 1, true), p("c", 70, 3))} conJurados={false} />,
    )
    expect(screen.getByText("Empate en el primer puesto")).toBeInTheDocument()
    expect(screen.getByText("Orquesta A y Orquesta B")).toBeInTheDocument()
    expect(screen.getByText(NOTA_EMPATE)).toBeInTheDocument()
  })

  it("del 4.º en adelante va en la lista compacta, con la etiqueta de empate", () => {
    render(
      <PodioCategoria
        categoria={cat(p("a", 90, 1), p("b", 85, 2), p("c", 80, 3), p("d", 70, 4, true), p("e", 70, 4, true))}
        conJurados={false}
      />,
    )
    const resto = screen.getByRole("list", { name: "Resto de la clasificación" })
    expect(within(resto).getAllByText("Empate")).toHaveLength(2)
    expect(screen.queryByText(/desempate/)).toBeNull()
  })
})
