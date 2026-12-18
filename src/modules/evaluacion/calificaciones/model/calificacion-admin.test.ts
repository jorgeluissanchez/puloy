import { describe, expect, it } from "vitest"
import {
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
