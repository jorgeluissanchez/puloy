import { useQuery } from "@tanstack/react-query"
import { act, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { supabaseNavegador } from "@/platform/supabase"
import { renderHookConQuery } from "@/test/render"
import { cerrarSesion, iniciarSesionComo } from "@/test/sesion"
import { useBorrarAgrupacion, useDescalificacion, useGuardarAgrupacion } from "./mutations"
import { agrupacionesQuery, fichaAdminQuery } from "./queries"

beforeEach(() => iniciarSesionComo("admin"))
afterEach(() => cerrarSesion())

const nueva = {
  nombre: "Orquesta de Prueba",
  categoriaId: "cat-salsa",
  noche: "2027-02-06",
  orden: 21,
  integrantes: 14,
  representanteNombre: "Representante",
  representanteCorreo: "rep@ejemplo.test",
  representanteTelefono: "",
}

describe("agrupaciones (admin)", () => {
  it("lista por noche y orden con su número de calificaciones", async () => {
    const { result } = renderHookConQuery(() => useQuery(agrupacionesQuery(supabaseNavegador(), "e-2027")))
    await waitFor(() => expect(result.current.data).toHaveLength(20))
    expect(result.current.data?.[0]).toMatchObject({ nombre: "Orquesta Brisa del Magdalena", calificaciones: 2 })
    expect(result.current.data?.at(-1)?.noche).toBe("2027-02-06")
  })

  it("crea con representante y lo muestra en la ficha", async () => {
    const { result } = renderHookConQuery(() => useGuardarAgrupacion("e-2027"))
    const id = await result.current.mutateAsync({ valores: nueva })
    const ficha = renderHookConQuery(() => useQuery(fichaAdminQuery(supabaseNavegador(), id ?? "")))
    await waitFor(() => expect(ficha.result.current.data?.representante?.correo).toBe("rep@ejemplo.test"))
  })

  it("rechaza orden repetido, noche fuera del evento y cambio de categoría con calificaciones", async () => {
    const { result } = renderHookConQuery(() => useGuardarAgrupacion("e-2027"))
    await expect(result.current.mutateAsync({ valores: { ...nueva, orden: 1 } })).rejects.toMatchObject({
      message: expect.stringContaining("groups_event_id_performance_order_key"),
    })
    await expect(result.current.mutateAsync({ valores: { ...nueva, noche: "2027-02-07" } })).rejects.toMatchObject({
      message: "invalid_performance_night",
    })
    await expect(
      result.current.mutateAsync({
        id: "g-01",
        valores: { ...nueva, orden: 1, noche: "2027-02-05", categoriaId: "cat-merengue" },
      }),
    ).rejects.toMatchObject({ message: "group_category_locked" })
  })

  it("no borra una agrupación con calificaciones", async () => {
    const { result } = renderHookConQuery(() => useBorrarAgrupacion())
    await expect(result.current.mutateAsync("g-01")).rejects.toMatchObject({
      message: expect.stringContaining("scores_group_id_fkey"),
    })
    await act(() => result.current.mutateAsync("g-20"))
  })

  it("descalifica con motivo y revierte", async () => {
    const { result } = renderHookConQuery(() => ({
      ficha: useQuery(fichaAdminQuery(supabaseNavegador(), "g-05")),
      descalificar: useDescalificacion("g-05"),
    }))
    await act(() => result.current.descalificar.mutateAsync("Excedió el tiempo"))
    await waitFor(() => expect(result.current.ficha.data?.agrupacion.motivoDescalificacion).toBe("Excedió el tiempo"))
    await act(() => result.current.descalificar.mutateAsync(null))
    await waitFor(() => expect(result.current.ficha.data?.agrupacion.descalificada).toBe(false))
  })
})
