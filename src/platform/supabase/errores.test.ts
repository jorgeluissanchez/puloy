import { describe, expect, it } from "vitest"
import { mensajeDeError } from "./errores"

describe("mensajeDeError", () => {
  it("traduce el código que lanzan las funciones de la base", () => {
    expect(mensajeDeError({ message: "already_scored" })).toBe("Ya enviaste una calificación para esta agrupación.")
    expect(mensajeDeError({ message: "scoring_disabled" })).toBe("La calificación de este evento está cerrada.")
  })

  it("reconoce restricciones de Postgres por su nombre", () => {
    expect(
      mensajeDeError({ message: 'duplicate key value violates unique constraint "categories_event_id_name_key"' }),
    ).toBe("Ya existe una categoría con ese nombre en el evento.")
    expect(
      mensajeDeError({ message: 'violates foreign key constraint "scores_group_id_fkey" on table "scores"' }),
    ).toBe("No se puede borrar: la agrupación ya tiene calificaciones.")
  })

  it("un error desconocido da un mensaje genérico", () => {
    expect(mensajeDeError(new Error("fetch failed"))).toBe("No se pudo completar la acción. Inténtalo de nuevo.")
  })
})
