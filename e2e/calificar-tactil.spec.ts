import { expect, test } from "@playwright/test"
import { botonEnviar, CRITERIOS, entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(({ page }, info) => {
  test.skip(!info.project.use.hasTouch, "Solo en pantallas táctiles")
  return reiniciarSimulador(page)
})

test("en táctil: notas de 48 px, barra de envío al alcance y sin scroll horizontal", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.getByRole("link", { name: "Calificar", exact: true }).tap()
  await expect(page).toHaveURL(/agrupaciones\//)

  await expect(page.getByRole("radiogroup")).toHaveCount(1)
  for (const criterio of CRITERIOS) {
    const nota = page.getByRole("radiogroup", { name: criterio }).getByText("7", { exact: true })
    const caja = await nota.boundingBox()
    expect(caja?.height).toBeGreaterThanOrEqual(48)
    await nota.tap()
  }
  await expect(page.getByRole("heading", { name: "Revisar y enviar" })).toBeVisible()

  const enviar = botonEnviar(page)
  const viewport = page.viewportSize()!
  // La barra se reacomoda al entrar a la revisión: se mide cuando quedó quieta.
  await expect
    .poll(async () => {
      const caja = await enviar.boundingBox()
      return caja!.y + caja!.height
    })
    .toBeLessThanOrEqual(viewport.height)
  expect((await enviar.boundingBox())!.height).toBeGreaterThanOrEqual(48)

  const desborde = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(desborde).toBeLessThanOrEqual(0)

  await enviar.tap()
  const dialogo = page.getByRole("alertdialog")
  await dialogo.getByRole("button", { name: "Enviar calificación" }).tap()
  await expect(page.getByRole("heading", { name: "Calificación enviada" })).toBeVisible()

  await page.getByRole("link", { name: "Volver al evento" }).first().tap()
  await expect(page.getByRole("alertdialog", { name: "¿Salir sin enviar?" })).toHaveCount(0)
  await expect(page).not.toHaveURL(/agrupaciones\//)
})
