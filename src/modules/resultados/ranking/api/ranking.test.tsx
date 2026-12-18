import { useQuery } from "@tanstack/react-query"
import { waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { datos } from "@/platform/backend-simulado"
import { supabaseNavegador } from "@/platform/supabase"
import { renderHookConQuery } from "@/test/render"
import { cerrarSesion, iniciarSesionComo } from "@/test/sesion"
import { rankingQuery } from "./ranking"

afterEach(() => cerrarSesion())
const useRanking = () => useQuery(rankingQuery(supabaseNavegador(), "e-2027"))

describe("ranking", () => {
  it("el admin ve las 5 categorías con el número de jurados", async () => {
    await iniciarSesionComo("admin")
    const { result } = renderHookConQuery(useRanking)
    await waitFor(() => expect(result.current.data).toHaveLength(5))
    expect(result.current.data?.flatMap((c) => c.puestos).some((p) => (p.jurados ?? 0) > 0)).toBe(true)
  })

  it("el jurado recibe «ranking_not_published» hasta que se publica", async () => {
    await iniciarSesionComo("atorres")
    const { result } = renderHookConQuery(useRanking)
    await waitFor(() => expect(result.current.error).toMatchObject({ message: "ranking_not_published" }))
  })

  it("publicado, el jurado lo ve sin el número de jurados", async () => {
    datos().events.forEach((e) => (e.ranking_published = true))
    await iniciarSesionComo("atorres")
    const { result } = renderHookConQuery(useRanking)
    await waitFor(() => expect(result.current.data).toHaveLength(5))
    expect(result.current.data?.flatMap((c) => c.puestos).every((p) => p.jurados === null)).toBe(true)
  })
})
