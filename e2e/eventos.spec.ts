import { expect, test } from "@playwright/test"
import { elegir, entrarComo, reiniciarSimulador, salir } from "./apoyo"

test.beforeEach(({ page }) => reiniciarSimulador(page))

test("el admin crea un evento, una categoría y una agrupación", async ({ page }) => {
  await entrarComo(page, "admin")
  await page.getByRole("button", { name: "Crear evento", exact: true }).click()
  const dialogo = page.getByRole("dialog")
  await dialogo.getByLabel("Nombre").fill("Noche de Prueba")
  await dialogo.getByLabel("Inicio", { exact: true }).fill("05/02/2027")
  await dialogo.getByLabel("Fin", { exact: true }).fill("06/02/2027")
  await dialogo.getByLabel("Lugar").fill("Barranquilla")
  await dialogo.getByRole("button", { name: "Crear evento" }).click()

  await expect(page.getByRole("heading", { name: "Noche de Prueba", level: 1 })).toBeVisible()
  await page.getByRole("link", { name: /^Programa/ }).click()
  await page.getByRole("button", { name: "Agregar categoría" }).click()
  await page.getByRole("dialog").getByLabel("Nombre").fill("Salsa")
  await page.getByRole("dialog").getByRole("button", { name: "Guardar" }).click()
  await expect(page.getByRole("listitem", { name: "Salsa", exact: true })).toBeVisible()

  await page.getByRole("button", { name: "Agregar agrupación" }).click()
  const form = page.getByRole("dialog")
  await form.getByLabel("Nombre", { exact: true }).fill("Orquesta Inventada")
  await elegir(page, form.getByLabel("Categoría"), "Salsa")
  await form.getByRole("button", { name: "Guardar" }).click()
  await expect(page.getByRole("link", { name: "Orquesta Inventada", exact: true })).toBeVisible()
})

test("cerrar la calificación pide confirmación y bloquea al jurado", async ({ page }) => {
  await entrarComo(page, "admin")
  await page.getByRole("link", { name: "Noche de Orquestas 2027" }).click()
  await page.getByRole("switch", { name: "Calificación habilitada" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Cerrar calificación" }).click()
  await expect(page.getByRole("switch", { name: "Calificación habilitada" })).not.toBeChecked()

  await salir(page)
  await expect(page).toHaveURL(/\/login/)
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-05")
  await expect(page.getByText("La calificación de este evento está cerrada.")).toBeVisible()
})

test("no se borra una categoría con agrupaciones y el admin descalifica una agrupación", async ({ page }) => {
  await entrarComo(page, "admin")
  await page.goto("/admin/eventos/e-2027/programa")
  await page.getByRole("button", { name: "Acciones de Salsa", exact: true }).click()
  await expect(page.getByRole("menuitem", { name: /^Borrar/ })).toHaveAttribute("aria-disabled", "true")
  await page.keyboard.press("Escape")

  await page.goto("/admin/eventos/e-2027/agrupaciones/g-05")
  await page.getByRole("button", { name: "Descalificar" }).click()
  await page.getByLabel("Motivo de la descalificación").fill("Excedió los 15 minutos")
  await page.getByRole("dialog").getByRole("button", { name: "Descalificar" }).click()
  await expect(page.getByRole("heading", { name: "Fuera de competencia" })).toBeVisible()
  await expect(page.getByText("Excedió los 15 minutos", { exact: true })).toBeVisible()
})

test("el admin elimina un evento sin calificaciones y no puede eliminar uno calificado", async ({ page }) => {
  await entrarComo(page, "admin")
  await page.getByRole("button", { name: "Crear evento", exact: true }).click()
  const dialogo = page.getByRole("dialog")
  await dialogo.getByLabel("Nombre").fill("Noche Borrable")
  await dialogo.getByLabel("Inicio", { exact: true }).fill("05/03/2027")
  await dialogo.getByLabel("Fin", { exact: true }).fill("06/03/2027")
  await dialogo.getByLabel("Lugar").fill("Barranquilla")
  await dialogo.getByRole("button", { name: "Crear evento" }).click()
  await expect(page.getByRole("heading", { name: "Noche Borrable", level: 1 })).toBeVisible()

  await page.getByRole("button", { name: "Acciones de Noche Borrable" }).click()
  await page.getByRole("menuitem", { name: "Eliminar evento" }).click()
  const confirmar = page.getByRole("alertdialog")
  await expect(confirmar.getByText("¿Eliminar Noche Borrable?")).toBeVisible()
  await confirmar.getByRole("button", { name: "Eliminar evento" }).click()
  await expect(page).toHaveURL(/\/admin$/)
  await expect(page.getByText("Noche Borrable se eliminó")).toBeVisible()
  await expect(page.getByRole("link", { name: "Noche Borrable" })).toHaveCount(0)

  await page.goto("/admin/eventos/e-2027")
  await page.getByRole("button", { name: "Acciones de Noche de Orquestas 2027" }).click()
  await page.getByRole("menuitem", { name: "Eliminar evento" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar evento" }).click()
  await expect(page.getByText("Este evento ya tiene calificaciones; no se puede eliminar.")).toBeVisible()
  await expect(page.getByRole("heading", { name: "Noche de Orquestas 2027", level: 1 })).toBeVisible()
})
