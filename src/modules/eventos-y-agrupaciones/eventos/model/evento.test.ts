import { describe, expect, it } from "vitest"
import { esquemaEvento, eventoProximo, nochesDelEvento } from "./evento"

const valido = {
  nombre: "Noche de Orquestas 2027",
  inicio: "2027-02-05",
  fin: "2027-02-06",
  lugar: "Barranquilla",
  descripcion: "",
}

describe("esquemaEvento", () => {
  it("acepta un evento válido y recorta textos", () => {
    expect(esquemaEvento.parse({ ...valido, nombre: "  Noche  " }).nombre).toBe("Noche")
  })

  it("exige nombre, fechas y lugar", () => {
    const r = esquemaEvento.safeParse({ nombre: "", inicio: "", fin: "", lugar: "", descripcion: "" })
    expect(r.error?.issues.map((i) => i.path.join("."))).toEqual(["nombre", "inicio", "fin", "lugar"])
  })

  it("la fecha de fin no puede ser anterior a la de inicio", () => {
    const r = esquemaEvento.safeParse({ ...valido, fin: "2027-02-04" })
    expect(r.error?.issues[0]).toMatchObject({
      path: ["fin"],
      message: "La fecha de fin no puede ser anterior a la de inicio",
    })
  })
})

describe("nochesDelEvento", () => {
  it("lista cada día entre inicio y fin, incluidos", () => {
    expect(nochesDelEvento("2027-02-05", "2027-02-06")).toEqual(["2027-02-05", "2027-02-06"])
    expect(nochesDelEvento("2027-02-28", "2027-03-01")).toEqual(["2027-02-28", "2027-03-01"])
  })

  it("un solo día si inicio y fin coinciden", () => {
    expect(nochesDelEvento("2027-02-05", "2027-02-05")).toEqual(["2027-02-05"])
  })
})

const e = (id: string, inicio: string, fin: string) => ({ id, inicio, fin })

describe("eventoProximo", () => {
  it("elige el que no ha terminado y empieza antes", () => {
    const lista = [
      e("viejo", "2026-02-01", "2026-02-02"),
      e("tarde", "2028-02-01", "2028-02-02"),
      e("pronto", "2027-02-05", "2027-02-06"),
    ]
    expect(eventoProximo(lista, "2026-12-19")?.id).toBe("pronto")
    expect(eventoProximo(lista, "2029-01-01")).toBeUndefined()
  })
})

describe("descripción del evento", () => {
  it("acepta hasta 150 caracteres y rechaza más", () => {
    expect(esquemaEvento.safeParse({ ...valido, descripcion: "a".repeat(150) }).success).toBe(true)
    expect(esquemaEvento.safeParse({ ...valido, descripcion: "a".repeat(151) }).success).toBe(false)
  })
})
