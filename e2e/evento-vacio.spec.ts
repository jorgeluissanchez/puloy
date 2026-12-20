import { expect, test } from "@playwright/test"
import { entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(async ({ page }) => reiniciarSimulador(page))

test("un evento pasado sin agrupaciones y con un jurado no muestra errores en ninguna pestaña", async ({ page }) => {
  await entrarComo(page, "admin")
  const creado = await page.request.post("/api/eventos", {
    data: { nombre: "Noche vacía", inicio: "2026-12-01", fin: "2026-12-16", lugar: "Barranquilla", descripcion: "" },
  })
  const { id } = (await creado.json()) as { id: string }
  const jurados = (await (await page.request.get("/api/jurados")).json()) as Array<{ id: string }>
  expect((await page.request.post(`/api/eventos/${id}/jurados`, { data: { juradoId: jurados[0]?.id } })).ok()).toBe(
    true,
  )
  const errores: string[] = []
  page.on("response", (r) => {
    if (r.url().includes("/api/") && r.status() >= 400) errores.push(`${r.status()} ${r.url()}`)
  })
  for (const tab of ["", "/programa", "/jurados", "/calificaciones", "/resultados"]) {
    await page.goto(`/admin/eventos/${id}${tab}`)
    await page.waitForLoadState("networkidle")
    await expect(page.getByText("Se nos fue la música"), `pestaña ${tab || "resumen"}`).toHaveCount(0)
    await expect(page.getByText("Algo salió mal"), `pestaña ${tab || "resumen"}`).toHaveCount(0)
  }
  expect(errores).toEqual([])
})
