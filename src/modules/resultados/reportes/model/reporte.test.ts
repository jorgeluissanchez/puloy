import { describe, expect, it } from "vitest"
import {
  armarReporteGanadores,
  armarReporteResultados,
  esTipoReporte,
  nombreArchivo,
  type EntradaReporte,
} from "./reporte"

const entrada: EntradaReporte = {
  evento: { nombre: "Noche de Orquestas 2027", fechas: "5 y 6 de febrero de 2027", lugar: "Barranquilla" },
  generado: "6 de feb, 11:00 p. m.",
  criterios: [
    { id: "k1", nombre: "Acoplamiento", peso: 60 },
    { id: "k2", nombre: "Puesta en escena", peso: 40 },
  ],
  categorias: [
    { id: "c1", nombre: "Salsa" },
    { id: "c2", nombre: "Merengue" },
  ],
  ranking: [
    { categoriaId: "c1", grupoId: "a", puntaje: 90, puesto: 1, empate: true },
    { categoriaId: "c1", grupoId: "b", puntaje: 90, puesto: 1, empate: true },
    { categoriaId: "c1", grupoId: "c", puntaje: 70.5, puesto: 3, empate: false },
    { categoriaId: "c2", grupoId: "d", puntaje: null, puesto: null, empate: false },
  ],
  grupos: [
    {
      id: "a",
      nombre: "Orquesta A",
      categoriaId: "c1",
      descalificada: false,
      motivo: null,
      penalizaciones: 1,
      promedios: { k1: 8.5, k2: 9 },
    },
    {
      id: "b",
      nombre: "Orquesta B",
      categoriaId: "c1",
      descalificada: false,
      motivo: null,
      penalizaciones: 0,
      promedios: { k1: 8, k2: 9.25 },
    },
    {
      id: "c",
      nombre: "Orquesta C",
      categoriaId: "c1",
      descalificada: false,
      motivo: null,
      penalizaciones: 0,
      promedios: { k1: 6, k2: 7 },
    },
    {
      id: "d",
      nombre: "Orquesta D",
      categoriaId: "c2",
      descalificada: false,
      motivo: null,
      penalizaciones: 0,
      promedios: { k1: null, k2: null },
    },
    {
      id: "x",
      nombre: "Orquesta X",
      categoriaId: "c1",
      descalificada: true,
      motivo: "Excedió el tiempo",
      penalizaciones: 0,
      promedios: {},
    },
  ],
}

describe("reporte de resultados", () => {
  const r = armarReporteResultados(entrada)

  it("lista cada categoría en el orden del ranking con 2 decimales y promedios por criterio", () => {
    expect(r.categorias[0]?.filas.map((f) => [f.nombre, f.puntaje, f.ganador, f.empate])).toEqual([
      ["Orquesta A", "90,00", true, true],
      ["Orquesta B", "90,00", true, true],
      ["Orquesta C", "70,50", false, false],
    ])
    expect(r.categorias[0]?.filas[0]?.promedios).toEqual(["8,50", "9,00"])
    expect(r.categorias[0]?.filas[0]?.penalizaciones).toBe(1)
    expect(r.categorias[1]?.filas[0]).toMatchObject({ puntaje: "—", ganador: false, promedios: ["—", "—"] })
  })

  it("pone las descalificadas aparte con su motivo", () => {
    expect(r.categorias[0]?.descalificadas).toEqual([{ nombre: "Orquesta X", motivo: "Excedió el tiempo" }])
    expect(r.categorias[0]?.filas.some((f) => f.nombre === "Orquesta X")).toBe(false)
  })
})

describe("reporte de ganadores", () => {
  it("una o varias ganadoras por categoría; ninguna si no hay calificaciones", () => {
    const g = armarReporteGanadores(entrada)
    expect(g.categorias[0]).toEqual({
      nombre: "Salsa",
      empate: true,
      ganadoras: [
        { nombre: "Orquesta A", puntaje: "90,00" },
        { nombre: "Orquesta B", puntaje: "90,00" },
      ],
    })
    expect(g.categorias[1]?.ganadoras).toEqual([])
  })
})

describe("tipos y nombre de archivo", () => {
  it("solo acepta los dos tipos y arma un nombre sin tildes", () => {
    expect(esTipoReporte("resultados")).toBe(true)
    expect(esTipoReporte("otro")).toBe(false)
    expect(nombreArchivo("ganadores", "Noche de Orquestas 2027")).toBe("ganadores-noche-de-orquestas-2027.pdf")
  })
})
