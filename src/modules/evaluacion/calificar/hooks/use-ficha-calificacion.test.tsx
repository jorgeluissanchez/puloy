import { act, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { renderHookConQuery } from "@/test/render"
import { cerrarSesion, iniciarSesionComo } from "@/test/sesion"
import { useEnviarCalificacion } from "../api/mutations"
import { useFichaCalificacion } from "./use-ficha-calificacion"

const notas = {
  "crit-acoplamiento": 9,
  "crit-vocal": 9,
  "crit-originalidad": 9,
  "crit-escena": 9,
  "crit-publico": 9,
}

describe("useFichaCalificacion (jurado cmendoza)", () => {
  beforeEach(() => iniciarSesionComo("cmendoza"))
  afterEach(() => cerrarSesion())

  it("una agrupación sin calificar está pendiente y se puede calificar", async () => {
    const { result } = renderHookConQuery(() => useFichaCalificacion("g-05"))
    await waitFor(() => expect(result.current.estado).toBe("listo"))
    if (result.current.estado !== "listo") return
    expect(result.current.criterios).toHaveLength(5)
    expect(result.current.estadoAgrupacion).toBe("pendiente")
    expect(result.current.permiso).toEqual({ puede: true })
  })

  it("con una calificación vigente está enviada y no se puede calificar", async () => {
    const { result } = renderHookConQuery(() => useFichaCalificacion("g-01"))
    await waitFor(() => expect(result.current.estado).toBe("listo"))
    if (result.current.estado !== "listo") return
    expect(result.current.estadoAgrupacion).toBe("enviada")
    expect(result.current.permiso.puede).toBe(false)
  })

  it("al enviar, la ficha pasa a enviada con el total calculado por la base", async () => {
    const { result } = renderHookConQuery(() => ({
      ficha: useFichaCalificacion("g-05"),
      enviar: useEnviarCalificacion("g-05"),
    }))
    await waitFor(() => expect(result.current.ficha.estado).toBe("listo"))

    await act(() => result.current.enviar.mutateAsync({ notas, penalizada: false, motivo: "" }))

    await waitFor(() => {
      const ficha = result.current.ficha
      expect(ficha.estado === "listo" && ficha.vigente?.total).toBe(100)
    })
  })

  it("enviar sobre una vigente devuelve already_scored", async () => {
    const { result } = renderHookConQuery(() => useEnviarCalificacion("g-01"))
    await expect(result.current.mutateAsync({ notas, penalizada: false, motivo: "" })).rejects.toMatchObject({
      message: "already_scored",
    })
  })
})
