import { describe, expect, it } from "vitest"
import { borrarBorrador, guardarBorrador, leerBorrador, tieneNotas, type Almacen } from "./borrador"

function almacenEnMemoria(): Almacen {
  const datos = new Map<string, string>()
  return {
    getItem: (c) => datos.get(c) ?? null,
    setItem: (c, v) => void datos.set(c, v),
    removeItem: (c) => void datos.delete(c),
  }
}

const iniciales = { notas: { a: null, b: null }, penalizada: false, motivo: "" }

describe("borrador de calificación", () => {
  it("sin borrador devuelve los valores iniciales", () => {
    expect(leerBorrador(almacenEnMemoria(), "g-1", iniciales)).toEqual(iniciales)
  })

  it("recupera las notas guardadas de esa agrupación y no de otra", () => {
    const almacen = almacenEnMemoria()
    guardarBorrador(almacen, "g-1", { notas: { a: 7, b: null }, penalizada: true, motivo: "Tiempo" })
    expect(leerBorrador(almacen, "g-1", iniciales)).toEqual({
      notas: { a: 7, b: null },
      penalizada: true,
      motivo: "Tiempo",
    })
    expect(leerBorrador(almacen, "g-2", iniciales)).toEqual(iniciales)
  })

  it("descarta notas fuera de rango, criterios ajenos y JSON dañado", () => {
    const almacen = almacenEnMemoria()
    almacen.setItem("puloy:borrador-calificacion:g-1", JSON.stringify({ notas: { a: 12, b: 3, z: 5 } }))
    expect(leerBorrador(almacen, "g-1", iniciales).notas).toEqual({ a: null, b: 3 })
    almacen.setItem("puloy:borrador-calificacion:g-1", "{roto")
    expect(leerBorrador(almacen, "g-1", iniciales)).toEqual(iniciales)
  })

  it("se borra tras enviar", () => {
    const almacen = almacenEnMemoria()
    guardarBorrador(almacen, "g-1", { notas: { a: 7, b: 1 }, penalizada: false, motivo: "" })
    borrarBorrador(almacen, "g-1")
    expect(leerBorrador(almacen, "g-1", iniciales)).toEqual(iniciales)
    expect(tieneNotas(iniciales)).toBe(false)
  })
})
