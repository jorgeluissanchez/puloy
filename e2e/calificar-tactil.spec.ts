import { expect, test } from "@playwright/test"
import { entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(({ page }, info) => {
  test.skip(!info.project.use.hasTouch, "Solo en pantallas táctiles")
  return reiniciarSimulador(page)
})

test("en táctil: notas de 48 px, barra de envío al alcance y sin scroll horizontal", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.getByRole("link", { name: "Calificar" }).tap()
  await expect(page).toHaveURL(/agrupaciones\//)

  const grupos = page.getByRole("radiogroup")
  await expect(grupos).toHaveCount(5)
  const total = await grupos.count()
  for (let i = 0; i < total; i++) {
    const nota = grupos.nth(i).getByText("7", { exact: true })
    const caja = await nota.boundingBox()
    expect(caja?.height).toBeGreaterThanOrEqual(48)
    await nota.tap()
  }

  const enviar = page.getByRole("button", { name: "Revisar y enviar" })
  const viewport = page.viewportSize()!
  const caja = await enviar.boundingBox()
  expect(caja!.y + caja!.height).toBeLessThanOrEqual(viewport.height)
  expect(caja!.height).toBeGreaterThanOrEqual(48)

  const desborde = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(desborde).toBeLessThanOrEqual(0)

  await enviar.tap()
  const dialogo = page.getByRole("alertdialog")
  await dialogo.getByRole("button", { name: "Enviar calificación" }).tap()
  await expect(page.getByRole("heading", { name: "Calificación enviada" })).toBeVisible()
})
