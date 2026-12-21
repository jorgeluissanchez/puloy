import { expect, test } from "@playwright/test"
import { botonEnviar, CRITERIOS, entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(({ page }) => reiniciarSimulador(page))

test("el jurado califica una agrupación de punta a punta", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.getByRole("link", { name: "Orquesta Brisa del Magdalena", exact: true }).click()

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

  await botonEnviar(page).click()
  const dialogo = page.getByRole("alertdialog")
  await expect(dialogo).toContainText("88.89")
  await dialogo.getByRole("button", { name: "Enviar calificación" }).click()

  await expect(page.getByRole("region", { name: "Tu calificación" })).toContainText("88.89")
  await expect(page.getByText("Enviada", { exact: true })).toBeVisible()
  await expect(page.locator("[data-pie-calificar]")).toHaveCount(0)
})

test("sin todas las notas el envío queda deshabilitado y cada faltante lleva a su paso", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-01?paso=6")
  await expect(page.getByRole("heading", { name: "Revisar y enviar" })).toBeVisible()
  await expect(botonEnviar(page)).toBeDisabled()
  await expect(page.getByText("Te faltan 5 criterios por calificar")).toBeVisible()
  await page.getByRole("button", { name: /^Destreza vocal/ }).click()
  await expect(page.getByRole("radiogroup", { name: "Destreza vocal" })).toBeVisible()
})

test("al volver con notas sin enviar avisa que se borrarán", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-01")
  const volver = page.getByRole("link", { name: "Volver al evento" })
  await volver.click()
  await expect(page).toHaveURL(/\/jurado\?evento=e-2027$/)

  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-01")
  await page.getByRole("radiogroup", { name: CRITERIOS[0] }).getByText("7", { exact: true }).click()
  await volver.click()
  const aviso = page.getByRole("alertdialog", { name: "¿Salir sin enviar?" })
  await expect(aviso).toContainText("Las notas que llevas de esta agrupación se borrarán.")
  await aviso.getByRole("button", { name: "Seguir calificando" }).click()
  await expect(aviso).toHaveCount(0)
  await expect(page).toHaveURL(/agrupaciones\/g-01/)

  await volver.click()
  await aviso.getByRole("button", { name: "Salir sin enviar" }).click()
  await expect(page).toHaveURL(/\/jurado\?evento=e-2027$/)
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-01")
  await expect(page.getByRole("radiogroup", { name: CRITERIOS[0] }).getByRole("radio", { name: "7" })).not.toBeChecked()
})

test("una agrupación descalificada no se puede calificar", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-09")
  await expect(page.getByRole("heading", { name: "Esta agrupación no se califica" })).toBeVisible()
  await expect(page.getByText("Descalificada", { exact: true })).toBeVisible()
  await expect(page.locator("[data-pie-calificar]")).toHaveCount(0)
})

test("tras una anulación muestra el motivo y permite calificar de nuevo", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-04")
  await expect(page.getByText("Calificó la agrupación equivocada")).toBeVisible()
  await expect(page.getByRole("button", { name: "Siguiente" })).toBeVisible()
})

test("la ruta vieja del evento lleva al inicio unificado con collar y placas", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027")
  await expect(page).toHaveURL(/\/jurado\?evento=e-2027$/)
  await expect(page.getByRole("heading", { name: "Agrupaciones" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Orquesta Brisa del Magdalena", exact: true })).toBeVisible()
})
