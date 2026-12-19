import { describe, expect, it } from "vitest"
import {
  aMascara,
  enmascarar,
  etiquetaDia,
  fueraDeLimites,
  moverFoco,
  parsearMascara,
  posicionEnRango,
  semanasDelMes,
  sumarMeses,
} from "./calendario"

describe("máscara dd/mm/aaaa", () => {
  it("pone las barras al escribir y descarta letras", () => {
    expect(enmascarar("05022")).toBe("05/02/2")
    expect(enmascarar("05a02b2027x9")).toBe("05/02/2027")
  })
  it("parsea solo fechas completas y reales", () => {
    expect(parsearMascara("05/02/2027")).toBe("2027-02-05")
    expect(parsearMascara("31/02/2027")).toBeNull()
    expect(parsearMascara("5/2/2027")).toBeNull()
    expect(aMascara("2027-02-05")).toBe("05/02/2027")
  })
})

describe("navegación de mes", () => {
  it("recorta al último día del mes destino", () => {
    expect(sumarMeses("2027-01-31", 1)).toBe("2027-02-28")
    expect(sumarMeses("2027-01-15", -1)).toBe("2026-12-15")
  })
  it("la rejilla empieza en lunes y cubre el mes", () => {
    const semanas = semanasDelMes("2027-02-10")
    expect(semanas).toHaveLength(6)
    expect(semanas[0]?.[0]).toBe("2027-02-01")
    expect(semanas.flat()).toContain("2027-02-28")
  })
  it("teclas WAI-ARIA", () => {
    expect(moverFoco("2027-02-05", "ArrowDown")).toBe("2027-02-12")
    expect(moverFoco("2027-02-05", "Home")).toBe("2027-02-01")
    expect(moverFoco("2027-02-05", "End")).toBe("2027-02-07")
    expect(moverFoco("2027-02-05", "PageDown", true)).toBe("2028-02-05")
    expect(moverFoco("2027-02-05", "a")).toBeNull()
  })
})

describe("rango y límites", () => {
  it("ubica cada día en la franja", () => {
    expect(posicionEnRango("2027-02-05", "2027-02-05", "2027-02-07")).toBe("inicio")
    expect(posicionEnRango("2027-02-06", "2027-02-05", "2027-02-07")).toBe("medio")
    expect(posicionEnRango("2027-02-08", "2027-02-05", "2027-02-07")).toBe("fuera")
    expect(posicionEnRango("2027-02-06", "2027-02-07", "2027-02-05")).toBe("fuera")
  })
  it("deshabilita antes del mínimo", () => {
    expect(fueraDeLimites("2027-02-04", "2027-02-05")).toBe(true)
    expect(fueraDeLimites("2027-02-05", "2027-02-05")).toBe(false)
  })
  it("etiqueta completa en español", () => {
    expect(etiquetaDia("2027-02-05")).toBe("viernes, 5 de febrero de 2027")
  })
})
