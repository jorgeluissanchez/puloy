import { expect, test } from "@playwright/test"
import { entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(({ page }) => reiniciarSimulador(page))

test("el admin anula una calificación con motivo y el jurado puede volver a calificar", async ({ page }) => {
  await entrarComo(page, "admin")
  await page.goto("/admin/eventos/e-2027/agrupaciones/g-01")
  await page.getByRole("button", { name: /Anular calificación de Carlos Mendoza/ }).click()
  const dialogo = page.getByRole("dialog", { name: "Anular calificación" })
  await dialogo.getByLabel("Motivo de la anulación").fill("Error de digitación")
  await dialogo.getByRole("button", { name: "Anular calificación" }).click()
  await expect(dialogo).toHaveCount(0)
  await expect(page.getByText("Error de digitación")).toBeVisible()
  await expect(page.getByRole("button", { name: /Anular calificación de Carlos Mendoza/ })).toHaveCount(0)

  await page.getByRole("button", { name: "Salir" }).click()
  await expect(page).toHaveURL(/\/login/)
  await entrarComo(page, "cmendoza")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-01")
  await expect(page.getByText("Error de digitación")).toBeVisible()
  await expect(page.getByRole("button", { name: "Revisar y enviar" })).toBeVisible()
})

test("la pestaña Calificaciones del evento filtra por jurado y estado", async ({ page }) => {
  await entrarComo(page, "admin")
  await page.goto("/admin/eventos/e-2027/calificaciones")
  await page.getByLabel("Estado").selectOption("anuladas")
  await expect(page.getByText("Calificó la agrupación equivocada")).toBeVisible()
  await expect(page.getByRole("button", { name: /Anular calificación de/ })).toHaveCount(0)
  await page.getByLabel("Estado").selectOption("todas")
  await page.getByLabel("Jurado", { exact: true }).selectOption({ label: "Diana Ospina" })
  await expect(page.getByRole("button", { name: /Anular calificación de Diana Ospina/ })).toHaveCount(2)
})
