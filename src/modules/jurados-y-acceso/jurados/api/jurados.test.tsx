import { useQuery } from "@tanstack/react-query"
import { act, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { supabaseNavegador } from "@/platform/supabase"
import { renderHookConQuery } from "@/test/render"
import { cerrarSesion, iniciarSesionComo } from "@/test/sesion"
import { juradosDelEventoQuery, juradosQuery, useAsignarJurado, useQuitarJurado } from "./jurados"

beforeEach(() => iniciarSesionComo("admin"))
afterEach(() => cerrarSesion())

const useJuradosDelEvento = () => ({
  todos: useQuery(juradosQuery(supabaseNavegador())),
  delEvento: useQuery(juradosDelEventoQuery(supabaseNavegador(), "e-2027")),
  asignar: useAsignarJurado("e-2027"),
  quitar: useQuitarJurado("e-2027"),
})

const J5 = "00000000-0000-4000-8000-000000000005"

describe("jurados del evento", () => {
  it("lista los 5 jurados ordenados por nombre", async () => {
    const { result } = renderHookConQuery(useJuradosDelEvento)
    await waitFor(() => expect(result.current.todos.data).toHaveLength(5))
    expect(result.current.todos.data?.[0]).toMatchObject({ nombre: "Ana Lucía Torres", usuario: "atorres" })
  })

  it("quita un jurado sin calificaciones y lo vuelve a asignar", async () => {
    const { result } = renderHookConQuery(useJuradosDelEvento)
    await waitFor(() => expect(result.current.delEvento.data).toHaveLength(5))
    await act(() => result.current.quitar.mutateAsync(J5))
    await waitFor(() => expect(result.current.delEvento.data).toHaveLength(4))
    await act(() => result.current.asignar.mutateAsync(J5))
    await waitFor(() => expect(result.current.delEvento.data).toHaveLength(5))
  })

  it("no quita a un jurado que ya calificó", async () => {
    const { result } = renderHookConQuery(useJuradosDelEvento)
    await expect(result.current.quitar.mutateAsync("00000000-0000-4000-8000-000000000002")).rejects.toMatchObject({
      message: "juror_has_scores",
    })
  })

  it("no asigna una cuenta que no es de jurado", async () => {
    const { result } = renderHookConQuery(useJuradosDelEvento)
    await expect(result.current.asignar.mutateAsync("00000000-0000-4000-8000-000000000000")).rejects.toMatchObject({
      message: "not_a_juror",
    })
  })
})
