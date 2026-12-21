import { expect, test } from "@playwright/test"
import { elegir, entrarComo, reiniciarSimulador, salir } from "./apoyo"

test.beforeEach(({ page }) => reiniciarSimulador(page))

test("el admin crea un jurado y este entra con la contraseña mostrada una vez", async ({ page }) => {
  await entrarComo(page, "admin")
  await page.getByRole("link", { name: "Jurados" }).click()
  await page.getByRole("button", { name: "Crear jurado" }).click()
  await page.getByLabel("Nombres").fill("Gabriela")
  await page.getByLabel("Apellidos").fill("Núñez Ríos")
  await page.getByRole("button", { name: "Crear cuenta" }).click()

  const datos = page.getByRole("dialog", { name: "Datos de acceso" })
  await expect(datos.getByText("gnunez")).toBeVisible()
  const contrasena = (await datos.locator("dd").nth(1).textContent()) ?? ""
  expect(contrasena).toHaveLength(12)
  await datos.getByRole("button", { name: "Listo" }).click()
  await expect(page.getByRole("button", { name: "Copiar usuario gnunez" })).toBeVisible()

  await salir(page)
  await expect(page).toHaveURL(/\/login/)
  await page.getByLabel("Usuario").fill("gnunez")
  await page.getByLabel("Contraseña").fill(contrasena)
  await page.getByRole("button", { name: "Entrar" }).click()
  await expect(page).toHaveURL(/\/jurado$/)
})

test("asignar y quitar jurados del evento respeta las reglas", async ({ page }) => {
  await entrarComo(page, "admin")
  await page.goto("/admin/eventos/e-2027/jurados")
  await page.getByRole("button", { name: "Acciones de Carlos Mendoza" }).click()
  await page.getByRole("menuitem", { name: "Quitar del evento" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Quitar" }).click()
  await expect(page.getByText("No se puede quitar: el jurado ya calificó en este evento.")).toBeVisible()

  await page.getByRole("button", { name: "Acciones de Fernanda Ríos" }).click()
  await page.getByRole("menuitem", { name: "Quitar del evento" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Quitar" }).click()
  await expect(page.getByText("El reglamento prevé 5 jurados; este evento tiene 4.")).toBeVisible()
  await elegir(page, page.getByLabel("Jurado", { exact: true }), "Fernanda Ríos (frios)")
  await page.getByRole("button", { name: "Asignar" }).click()
  await expect(page.getByRole("article", { name: "Fernanda Ríos" })).toBeVisible()
  await expect(page.getByText("¡La mesa está completa!")).toBeVisible()
})

test("el admin elimina un jurado que nunca calificó; al que ya calificó no", async ({ page }) => {
  await entrarComo(page, "admin")
  await page.getByRole("link", { name: "Jurados" }).click()
  await page.getByRole("button", { name: "Crear jurado" }).click()
  await page.getByLabel("Nombres").fill("Pedro")
  await page.getByLabel("Apellidos").fill("Borrable")
  await page.getByRole("button", { name: "Crear cuenta" }).click()
  await page.getByRole("dialog", { name: "Datos de acceso" }).getByRole("button", { name: "Listo" }).click()

  await page.getByRole("button", { name: "Acciones de Pedro Borrable" }).click()
  await page.getByRole("menuitem", { name: "Eliminar jurado" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar jurado" }).click()
  await expect(page.getByText("Pedro Borrable ya no es jurado")).toBeVisible()
  await expect(page.getByRole("button", { name: "Acciones de Pedro Borrable" })).toHaveCount(0)

  await page.getByRole("button", { name: "Acciones de Carlos Mendoza" }).click()
  await page.getByRole("menuitem", { name: "Eliminar jurado" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar jurado" }).click()
  await expect(page.getByText("Ya calificó, no se puede eliminar; quítalo del evento.")).toBeVisible()
  await expect(page.getByRole("button", { name: "Acciones de Carlos Mendoza" })).toBeVisible()
})
