import { useQuery } from "@tanstack/react-query"
import { waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { supabaseNavegador } from "@/platform/supabase"
import { renderHookConQuery } from "@/test/render"
import { cerrarSesion, iniciarSesionComo } from "@/test/sesion"
import { eventoParaCalificarQuery } from "./queries"

afterEach(() => cerrarSesion())

describe("eventoParaCalificarQuery (atorres)", () => {
  it("calcula el estado de cada agrupación para el jurado", async () => {
    await iniciarSesionComo("atorres")
    const { result } = renderHookConQuery(() => useQuery(eventoParaCalificarQuery(supabaseNavegador(), "e-2027")))
    await waitFor(() => expect(result.current.data).toBeDefined())
    const estado = (id: string) => result.current.data?.agrupaciones.find((g) => g.id === id)?.estado
    expect(result.current.data?.agrupaciones).toHaveLength(20)
    expect(estado("g-04")).toBe("anulada")
    expect(estado("g-09")).toBe("descalificada")
    expect(estado("g-01")).toBe("pendiente")
  })
})
