import { useQuery } from "@tanstack/react-query"
import { act, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { supabaseNavegador } from "@/platform/supabase"
import { renderHookConQuery } from "@/test/render"
import { cerrarSesion, iniciarSesionComo } from "@/test/sesion"
import { categoriasQuery, useBorrarCategoria, useGuardarCategoria } from "./categorias"

beforeEach(() => iniciarSesionComo("admin"))
afterEach(() => cerrarSesion())

const useCategoriasYMutaciones = () => ({
  lista: useQuery(categoriasQuery(supabaseNavegador(), "e-2027")),
  guardar: useGuardarCategoria("e-2027"),
  borrar: useBorrarCategoria(),
})

describe("categorías (admin)", () => {
  it("lista las 5 categorías con su número de agrupaciones", async () => {
    const { result } = renderHookConQuery(useCategoriasYMutaciones)
    await waitFor(() => expect(result.current.lista.data).toHaveLength(5))
    expect(result.current.lista.data?.[0]).toMatchObject({ nombre: "Tropical–Folclórica", agrupaciones: 4 })
  })

  it("no deja repetir el nombre en el evento", async () => {
    const { result } = renderHookConQuery(useCategoriasYMutaciones)
    await expect(
      result.current.guardar.mutateAsync({ valores: { nombre: "Salsa", descripcion: "", orden: 9 } }),
    ).rejects.toMatchObject({ message: expect.stringContaining("categories_event_id_name_key") })
  })

  it("no deja borrar una categoría con agrupaciones, sí una vacía", async () => {
    const { result } = renderHookConQuery(useCategoriasYMutaciones)
    await expect(result.current.borrar.mutateAsync("cat-salsa")).rejects.toMatchObject({
      message: expect.stringContaining("groups_category_id_fkey"),
    })
    await act(() => result.current.guardar.mutateAsync({ valores: { nombre: "Champeta", descripcion: "", orden: 6 } }))
    await waitFor(() => expect(result.current.lista.data).toHaveLength(6))
    const champeta = result.current.lista.data?.find((c) => c.nombre === "Champeta")
    await act(() => result.current.borrar.mutateAsync(champeta?.id ?? ""))
    await waitFor(() => expect(result.current.lista.data).toHaveLength(5))
  })

  it("un jurado no puede crear categorías (RLS)", async () => {
    await cerrarSesion()
    await iniciarSesionComo("atorres")
    const { result } = renderHookConQuery(useCategoriasYMutaciones)
    await expect(
      result.current.guardar.mutateAsync({ valores: { nombre: "X", descripcion: "", orden: 1 } }),
    ).rejects.toBeTruthy()
  })
})
