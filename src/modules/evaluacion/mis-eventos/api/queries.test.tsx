import { useQuery } from "@tanstack/react-query"
import { waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { supabaseNavegador } from "@/platform/supabase"
import { renderHookConQuery } from "@/test/render"
import { cerrarSesion, iniciarSesionComo } from "@/test/sesion"
import { misEventosQuery } from "./queries"

afterEach(() => cerrarSesion())

describe("misEventosQuery", () => {
  it("trae el evento asignado con el avance del jurado", async () => {
    await iniciarSesionComo("cmendoza")
    const { result } = renderHookConQuery(() => useQuery(misEventosQuery(supabaseNavegador())))
    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.data).toHaveLength(1)
    expect(result.current.data?.[0]).toMatchObject({
      nombre: "Noche de Orquestas 2027",
      avance: { enviadas: 4, total: 19 },
    })
  })
})
