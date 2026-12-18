import { describe, expect, it } from "vitest"
import { aEscrituraContacto, aFicha } from "./mapper"

const fila = {
  id: "g",
  name: "Orquesta",
  performance_order: 2,
  performance_night: "2027-02-06",
  members_count: 15,
  disqualified_at: null,
  disqualification_reason: null,
  category: { id: "c", name: "Salsa" },
  scores: [{ id: "s1" }, { id: "s2" }],
  group_contacts: { rep_name: "Rep", rep_email: null, rep_phone: "300" },
  event: { id: "e", name: "Noche", starts_on: "2027-02-05", ends_on: "2027-02-06" },
}

describe("mapper de agrupaciones", () => {
  it("ficha con representante y número de calificaciones", () => {
    expect(aFicha(fila)).toMatchObject({
      agrupacion: { nombre: "Orquesta", noche: "2027-02-06", calificaciones: 2, descalificada: false },
      representante: { nombre: "Rep", correo: "", telefono: "300" },
      evento: { inicio: "2027-02-05" },
    })
  })

  it("sin nombre de representante no se escribe contacto", () => {
    const valores = {
      nombre: "O",
      categoriaId: "c",
      noche: "2027-02-05",
      orden: 1,
      integrantes: null,
      representanteNombre: "",
      representanteCorreo: "",
      representanteTelefono: "",
    }
    expect(aEscrituraContacto("g", valores)).toBeNull()
    expect(aEscrituraContacto("g", { ...valores, representanteNombre: "Rep" })).toEqual({
      group_id: "g",
      rep_name: "Rep",
      rep_email: null,
      rep_phone: null,
    })
  })
})
