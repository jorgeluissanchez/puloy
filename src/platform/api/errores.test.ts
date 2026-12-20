import { describe, expect, it } from "vitest"
import { aErrorApi, ErrorApi } from "./errores"

describe("aErrorApi", () => {
  it("conserva el código de negocio de la base con su estado HTTP", () => {
    expect(aErrorApi({ message: "scoring_disabled", code: "P0001" })).toMatchObject({
      status: 409,
      message: "scoring_disabled",
    })
    expect(aErrorApi({ message: "not_allowed", code: "P0001" })).toMatchObject({ status: 403 })
    expect(aErrorApi({ message: "invalid_values", code: "P0001" })).toMatchObject({ status: 422 })
  })

  it("las restricciones de Postgres llegan con el nombre de la restricción", () => {
    const e = aErrorApi({
      code: "23505",
      message: 'duplicate key value violates unique constraint "event_jurors_pkey"',
    })
    expect(e).toMatchObject({ status: 409, message: expect.stringContaining("event_jurors_pkey") })
  })

  it("sesión vencida es 401; sin filas es 404; RLS es 403", () => {
    expect(aErrorApi({ code: "PGRST301", message: "JWT expired" }).status).toBe(401)
    expect(aErrorApi({ code: "PGRST116", message: "0 rows" }).status).toBe(404)
    expect(aErrorApi({ code: "42501", message: "permission denied" })).toMatchObject({
      status: 403,
      message: "not_allowed",
    })
  })

  it("lo desconocido es 500 sin filtrar el detalle", () => {
    expect(aErrorApi({ code: "XX000", message: "detalle interno" })).toMatchObject({
      status: 500,
      message: "error_interno",
    })
    expect(aErrorApi(new ErrorApi(418, "tetera"))).toMatchObject({ status: 418, code: "tetera" })
  })
})
