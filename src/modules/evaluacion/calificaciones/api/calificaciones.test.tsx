import { useQuery } from "@tanstack/react-query"
import { act, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { supabaseNavegador } from "@/platform/supabase"
import { renderHookConQuery } from "@/test/render"
import { cerrarSesion, iniciarSesionComo } from "@/test/sesion"
import { calificacionesEventoQuery, useAnularCalificacion } from "./calificaciones"

afterEach(() => cerrarSesion())

const usePanel = () => ({
  lista: useQuery(calificacionesEventoQuery(supabaseNavegador(), "e-2027")),
  anular: useAnularCalificacion(),
})

describe("calificaciones del evento (admin)", () => {
  beforeEach(() => iniciarSesionComo("admin"))

  it("trae vigentes y anuladas con sus notas por criterio, en orden de salida", async () => {
    const { result } = renderHookConQuery(usePanel)
    await waitFor(() => expect(result.current.lista.data).toHaveLength(7))
    const primera = result.current.lista.data?.[0]
    expect(primera?.grupo.nombre).toBeTruthy()
    expect(primera?.notas).toHaveLength(5)
    expect(primera?.notas[0]).toMatchObject({ criterio: "Acoplamiento y ejecución musical", peso: 25 })
    expect(result.current.lista.data?.filter((c) => c.anulacion)).toHaveLength(1)
  })

  it("anula con motivo y la lista se actualiza", async () => {
    const { result } = renderHookConQuery(usePanel)
    await waitFor(() => expect(result.current.lista.data).toBeDefined())
    const vigente = result.current.lista.data?.find((c) => !c.anulacion)
    await act(() => result.current.anular.mutateAsync({ id: vigente?.id ?? "", motivo: "Error de digitación" }))
    await waitFor(() =>
      expect(result.current.lista.data?.find((c) => c.id === vigente?.id)?.anulacion?.motivo).toBe(
        "Error de digitación",
      ),
    )
  })
})

describe("un jurado", () => {
  beforeEach(() => iniciarSesionComo("cmendoza"))

  it("solo ve sus propias calificaciones y no puede anular", async () => {
    const { result } = renderHookConQuery(usePanel)
    await waitFor(() => expect(result.current.lista.data).toBeDefined())
    expect(result.current.lista.data?.every((c) => c.jurado.nombre === "Carlos Mendoza")).toBe(true)
    await expect(
      result.current.anular.mutateAsync({ id: result.current.lista.data?.[0]?.id ?? "", motivo: "x" }),
    ).rejects.toMatchObject({ message: "not_allowed" })
  })
})
