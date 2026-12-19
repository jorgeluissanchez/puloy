import { expect, test } from "@playwright/test"
import { entrarComo, reiniciarSimulador, salir } from "./apoyo"

test.beforeEach(({ page }) => reiniciarSimulador(page))

test("el admin anula una calificación con motivo y el jurado puede volver a calificar", async ({ page }) => {
  await entrarComo(page, "admin")
  await page.goto("/admin/eventos/e-2027/agrupaciones/g-01")
  await page.getByRole("button", { name: /Acciones de la calificación de Carlos Mendoza/ }).click()
  await page.getByRole("menuitem", { name: "Anular calificación" }).click()
  const dialogo = page.getByRole("dialog", { name: "Anular calificación" })
  await dialogo.getByLabel("Motivo de la anulación").fill("Error de digitación")
  await dialogo.getByRole("button", { name: "Anular calificación" }).click()
  await expect(dialogo).toHaveCount(0)
  await expect(page.getByText("Error de digitación")).toBeVisible()
  await expect(page.getByRole("button", { name: /Acciones de la calificación de Carlos Mendoza/ })).toHaveCount(0)

  await salir(page)
  await expect(page).toHaveURL(/\/login/)
  await entrarComo(page, "cmendoza")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-01")
  await expect(page.getByText("Error de digitación")).toBeVisible()
  await expect(page.getByRole("button", { name: "Revisar y enviar" })).toBeVisible()
})

test("la pestaña Calificaciones del evento filtra por jurado y estado", async ({ page }) => {
  await entrarComo(page, "admin")
  await page.goto("/admin/eventos/e-2027/calificaciones")
  const estado = page.getByRole("group", { name: "Estado" })
  await estado.getByRole("button", { name: "Solo anuladas" }).click()
  await expect(estado.getByRole("button", { name: "Solo anuladas" })).toHaveAttribute("aria-pressed", "true")
  await expect(page.getByText("Calificó la agrupación equivocada")).toBeVisible()
  await expect(page.getByRole("button", { name: /Acciones de la calificación de/ })).toHaveCount(0)
  await estado.getByRole("button", { name: "Todas" }).click()
  await page.getByRole("group", { name: "Jurado" }).getByRole("button", { name: "Diana Ospina" }).click()
  await expect(page.getByRole("button", { name: /Acciones de la calificación de Diana Ospina/ })).toHaveCount(2)
  await expect(page.getByRole("button", { name: /Acciones de la calificación de Carlos Mendoza/ })).toHaveCount(0)
})
