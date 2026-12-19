import { expect, test } from "@playwright/test"
import { entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(({ page }) => reiniciarSimulador(page))

test("el jurado califica una agrupación de punta a punta", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.getByRole("link", { name: "Noche de Orquestas 2027" }).click()
  await page.getByRole("link", { name: /Orquesta Brisa del Magdalena/ }).click()

  const criterios = [
    "Acoplamiento y ejecución musical",
    "Destreza vocal",
    "Originalidad y creatividad",
    "Puesta en escena",
    "Aceptación del público",
  ]
  for (const criterio of criterios) {
    await page.getByRole("radiogroup", { name: criterio }).getByText("8", { exact: true }).click()
  }
  await expect(page.getByLabel("Puntaje")).toContainText("88.89")

  await page.getByRole("button", { name: "Revisar y enviar" }).click()
  const dialogo = page.getByRole("alertdialog")
  await expect(dialogo).toContainText("88.89")
  await dialogo.getByRole("button", { name: "Enviar calificación" }).click()

  await expect(page.getByRole("region", { name: "Tu calificación" })).toContainText("88.89")
  await expect(page.getByText("Enviada", { exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: "Revisar y enviar" })).toHaveCount(0)
})

test("sin todas las notas no deja enviar", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-01")
  // El primer clic puede caer antes de hidratar: se reintenta hasta ver los errores de la revisión.
  await expect(async () => {
    await page.getByRole("button", { name: "Revisar y enviar" }).click()
    await expect(page.getByText("Elige una nota para Destreza vocal")).toBeVisible({ timeout: 1500 })
  }).toPass()
})

test("una agrupación descalificada no se puede calificar", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-09")
  await expect(page.getByText(/Agrupación descalificada/)).toBeVisible()
  await expect(page.getByRole("button", { name: "Revisar y enviar" })).toHaveCount(0)
})

test("tras una anulación muestra el motivo y permite calificar de nuevo", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-04")
  await expect(page.getByText("Calificó la agrupación equivocada")).toBeVisible()
  await expect(page.getByRole("button", { name: "Revisar y enviar" })).toBeVisible()
})
