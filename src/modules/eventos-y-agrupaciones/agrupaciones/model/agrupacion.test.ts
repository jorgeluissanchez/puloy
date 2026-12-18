import { describe, expect, it } from "vitest"
import {
  ayudaIntegrantes,
  categoriaBloqueada,
  esquemaAgrupacion,
  esquemaDescalificacion,
  puedeBorrarAgrupacion,
  siguienteOrdenDeSalida,
} from "./agrupacion"

const base = {
  nombre: "Orquesta",
  categoriaId: "cat",
  noche: "2027-02-05",
  orden: 1,
  integrantes: null,
  representanteNombre: "",
  representanteCorreo: "",
  representanteTelefono: "",
}

describe("esquemaAgrupacion", () => {
  it("acepta una agrupación sin representante", () => {
    expect(esquemaAgrupacion.safeParse(base).success).toBe(true)
  })

  it("exige categoría, noche y orden positivo", () => {
    const r = esquemaAgrupacion.safeParse({ ...base, categoriaId: "", noche: "", orden: 0 })
    expect(r.error?.issues.map((i) => i.message)).toEqual([
      "Elige la categoría",
      "Elige la noche de presentación",
      "El orden empieza en 1",
    ])
  })

  it("si hay datos de contacto, exige el nombre del representante y un correo válido", () => {
    const r = esquemaAgrupacion.safeParse({ ...base, representanteCorreo: "mal" })
    expect(r.error?.issues.map((i) => i.message)).toContain("Correo no válido")
    const r2 = esquemaAgrupacion.safeParse({ ...base, representanteTelefono: "300" })
    expect(r2.error?.issues[0]?.message).toBe("Escribe el nombre del representante")
  })
})

describe("reglas de agrupación", () => {
  it("con calificaciones no se borra y la categoría queda fija", () => {
    expect(puedeBorrarAgrupacion({ calificaciones: 1 })).toBe(false)
    expect(categoriaBloqueada({ calificaciones: 1 })).toBe(true)
    expect(puedeBorrarAgrupacion({ calificaciones: 0 })).toBe(true)
  })

  it("propone el siguiente orden de salida", () => {
    expect(siguienteOrdenDeSalida([{ orden: 3 }, { orden: 7 }])).toBe(8)
  })

  it("integrantes es solo informativo", () => {
    expect(ayudaIntegrantes(30)).toMatch(/^Supera los 26/)
    expect(ayudaIntegrantes(12)).toMatch(/^Referencia/)
  })

  it("descalificar exige motivo", () => {
    expect(esquemaDescalificacion.safeParse({ motivo: "  " }).success).toBe(false)
  })
})
