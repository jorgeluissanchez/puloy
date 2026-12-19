import { describe, expect, it } from "vitest"
import { etiquetaPuesto, formatearPuntaje, ganadoras, repartir, textoJurados } from "./ranking"

const puesto = (grupoId: string, valor: number | null) => ({
  grupoId,
  nombre: grupoId,
  puntaje: 1,
  jurados: 1,
  puesto: valor,
  empate: false,
})

describe("ranking", () => {
  it("formatea el puntaje con 2 decimales y guion si no hay notas", () => {
    expect(formatearPuntaje(88.888)).toBe("88,89")
    expect(formatearPuntaje(90)).toBe("90,00")
    expect(formatearPuntaje(null)).toBe("—")
  })

  it("marca los empates en el puesto", () => {
    expect(etiquetaPuesto({ puesto: 1, empate: true })).toBe("1.º (empate)")
    expect(etiquetaPuesto({ puesto: 3, empate: false })).toBe("3.º")
    expect(etiquetaPuesto({ puesto: null, empate: false })).toBe("Sin calificar")
  })

  it("con empate en el primer puesto hay varias ganadoras", () => {
    const categoria = { id: "c", nombre: "C", puestos: [puesto("a", 1), puesto("b", 1), puesto("c", 3)] }
    expect(ganadoras(categoria).map((x) => x.grupoId)).toEqual(["a", "b"])
  })
})

describe("repartir y textoJurados", () => {
  it("separa las calificadas de las que faltan y escribe «2 de 5»", () => {
    const categoria = {
      id: "c",
      nombre: "Salsa",
      puestos: [
        { grupoId: "a", nombre: "A", puntaje: 80, jurados: 2, puesto: 1, empate: false },
        { grupoId: "b", nombre: "B", puntaje: null, jurados: 0, puesto: null, empate: false },
      ],
    }
    const { calificadas, porCalificar } = repartir(categoria)
    expect(calificadas.map((p) => p.grupoId)).toEqual(["a"])
    expect(porCalificar.map((p) => p.grupoId)).toEqual(["b"])
    expect(textoJurados(2, 5)).toBe("2 de 5")
    expect(textoJurados(2, undefined)).toBe("2")
  })
})
