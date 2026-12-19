import { expect, test } from "@playwright/test"
import { entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(({ page }) => reiniciarSimulador(page))

test("el jurado ve el ranking solo cuando el admin lo publica", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/ranking")
  await expect(page.getByText("El ranking aún no está publicado.")).toBeVisible()
  await page.getByRole("button", { name: "Salir" }).click()
  await expect(page).toHaveURL(/\/login/)

  await entrarComo(page, "admin")
  await page.goto("/admin/eventos/e-2027/resultados")
  await expect(page.getByRole("table", { name: /^Ranking de / }).first()).toBeVisible()
  await expect(page.getByRole("columnheader", { name: "Jurados" }).first()).toBeVisible()
  await page.goto("/admin/eventos/e-2027")
  await page.getByRole("switch", { name: "Ranking publicado" }).click()
  const confirmar = page.getByRole("alertdialog")
  if (await confirmar.isVisible()) await confirmar.getByRole("button").last().click()
  await expect(page.getByRole("switch", { name: "Ranking publicado" })).toBeChecked()
  await page.getByRole("button", { name: "Salir" }).click()
  await expect(page).toHaveURL(/\/login/)

  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/ranking")
  await expect(page.getByRole("table", { name: /^Ranking de / })).toHaveCount(3)
  await expect(page.getByText("Aún sin calificaciones")).toHaveCount(2)
  await expect(page.getByText("Ganador").first()).toBeVisible()
  await expect(page.getByRole("columnheader", { name: "Jurados" })).toHaveCount(0)
})

test("el admin descarga los dos PDF; un jurado no", async ({ page }) => {
  test.setTimeout(90_000)
  await entrarComo(page, "admin")
  await page.goto("/admin/eventos/e-2027/resultados")
  await expect(page.getByRole("link", { name: "Descargar resultados (PDF)" })).toBeVisible()
  for (const tipo of ["resultados", "ganadores"]) {
    const r = await page.request.get(`/admin/eventos/e-2027/reportes/${tipo}`)
    expect(r.status()).toBe(200)
    expect(r.headers()["content-type"]).toBe("application/pdf")
    expect((await r.body()).subarray(0, 5).toString()).toBe("%PDF-")
  }
  await page.getByRole("button", { name: "Salir" }).click()
  await expect(page).toHaveURL(/\/login/)

  await entrarComo(page, "atorres")
  const r = await page.request.get("/admin/eventos/e-2027/reportes/resultados")
  expect(r.headers()["content-type"]).not.toBe("application/pdf")
})
