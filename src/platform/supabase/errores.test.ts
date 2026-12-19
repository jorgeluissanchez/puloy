import { describe, expect, it } from "vitest"
import { MENSAJE_SESION_VENCIDA, MENSAJE_SIN_CONEXION, mensajeDeError, tipoDeError } from "./errores"

describe("mensajeDeError", () => {
  it("traduce el código que lanzan las funciones de la base y dice cómo seguir", () => {
    expect(mensajeDeError({ message: "already_scored" })).toBe(
      "Ya enviaste una calificación para esta agrupación. Para cambiarla, pide a la administración que la anule.",
    )
    expect(mensajeDeError({ message: "scoring_disabled" })).toBe(
      "La calificación de este evento está cerrada. Si crees que es un error, avisa a la administración.",
    )
    expect(tipoDeError({ message: "group_disqualified" })).toBe("regla")
  })

  it("reconoce restricciones de Postgres por su nombre", () => {
    expect(
      mensajeDeError({ message: 'duplicate key value violates unique constraint "categories_event_id_name_key"' }),
    ).toBe("Ya existe una categoría con ese nombre en el evento.")
    expect(
      mensajeDeError({ message: 'violates foreign key constraint "scores_group_id_fkey" on table "scores"' }),
    ).toBe("No se puede borrar: la agrupación ya tiene calificaciones.")
  })

  it("sin red dice que lo escrito sigue ahí y cómo reintentar", () => {
    expect(tipoDeError(new TypeError("Failed to fetch"))).toBe("red")
    expect(mensajeDeError(new Error("fetch failed"))).toBe(MENSAJE_SIN_CONEXION)
  })

  it("con la sesión vencida pide volver a entrar", () => {
    expect(tipoDeError({ code: "PGRST301", message: "JWT expired" })).toBe("sesion")
    expect(mensajeDeError({ message: "JWT expired" })).toBe(MENSAJE_SESION_VENCIDA)
  })

  it("un error desconocido da un mensaje genérico con el siguiente paso", () => {
    expect(tipoDeError(new Error("boom"))).toBe("desconocido")
    expect(mensajeDeError(new Error("boom"))).toBe(
      "No se pudo completar la acción. Espera unos segundos y vuelve a intentarlo.",
    )
  })
})
