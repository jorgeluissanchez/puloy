import { describe, expect, it } from "vitest"
import {
  agruparPorAgrupacion,
  esquemaAnulacion,
  filtrarCalificaciones,
  juradosDe,
  ordenarCalificaciones,
  type CalificacionAdmin,
} from "./calificacion-admin"

const c = (id: string, noche: string, orden: number, jurado: string, anulada = false): CalificacionAdmin => ({
  id,
  grupo: { id: `g${orden}`, nombre: `G${orden}`, orden, noche, categoria: "Salsa" },
  jurado: { id: jurado, nombre: jurado.toUpperCase() },
  total: 80,
  penalizada: false,
  motivoPenalizacion: null,
  enviadaEl: "2027-02-05T20:00:00Z",
  anulacion: anulada ? { fecha: "2027-02-05T21:00:00Z", motivo: "x" } : null,
  notas: [],
})

describe("calificaciones del admin", () => {
  const lista = [
    c("1", "2027-02-06", 1, "b"),
    c("2", "2027-02-05", 3, "a", true),
    c("3", "2027-02-05", 3, "a"),
    c("4", "2027-02-05", 1, "c"),
  ]

  it("ordena por noche, orden de salida y jurado", () => {
    expect(ordenarCalificaciones(lista).map((x) => x.id)).toEqual(["4", "2", "3", "1"])
  })

  it("filtra por jurado y estado", () => {
    expect(filtrarCalificaciones(lista, { juradoId: "a", estado: "todas" }).map((x) => x.id)).toEqual(["2", "3"])
    expect(filtrarCalificaciones(lista, { juradoId: "", estado: "anuladas" }).map((x) => x.id)).toEqual(["2"])
    expect(filtrarCalificaciones(lista, { juradoId: "", estado: "vigentes" })).toHaveLength(3)
  })

  it("agrupa por agrupación y promedia solo las vigentes", () => {
    const franjas = agruparPorAgrupacion([
      { ...c("2", "2027-02-05", 3, "a", true), total: 10 },
      { ...c("3", "2027-02-05", 3, "b"), total: 70 },
      { ...c("5", "2027-02-05", 3, "c"), total: 90 },
      c("6", "2027-02-05", 4, "a", true),
    ])
    expect(franjas.map((f) => [f.grupo.id, f.calificaciones.length, f.promedio])).toEqual([
      ["g3", 3, 80],
      ["g4", 1, null],
    ])
  })

  it("lista los jurados sin repetir, por nombre", () => {
    expect(juradosDe(lista)).toEqual([
      { valor: "a", etiqueta: "A" },
      { valor: "b", etiqueta: "B" },
      { valor: "c", etiqueta: "C" },
    ])
  })

  it("la anulación exige motivo", () => {
    expect(esquemaAnulacion.safeParse({ motivo: "  " }).success).toBe(false)
    expect(esquemaAnulacion.parse({ motivo: " Error " })).toEqual({ motivo: "Error" })
  })
})
