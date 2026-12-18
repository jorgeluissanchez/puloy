import { expect, test } from "@playwright/test"
import { entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(({ page }) => reiniciarSimulador(page))

test("sin sesión, las zonas privadas llevan al login", async ({ page }) => {
  await page.goto("/admin")
  await expect(page).toHaveURL(/\/login$/)
})

test("credenciales incorrectas muestran un error genérico", async ({ page }) => {
  await page.goto("/login")
  await page.getByLabel("Usuario").fill("admin")
  await page.getByLabel("Contraseña").fill("incorrecta")
  await page.getByRole("button", { name: "Entrar" }).click()
  await expect(page.getByText("Usuario o contraseña incorrectos.")).toBeVisible()
})

test("el jurado no puede entrar a la zona del admin", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/admin")
  await expect(page).toHaveURL(/\/jurado$/)
})

test("salir cierra la sesión", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.getByRole("button", { name: "Salir" }).click()
  await expect(page).toHaveURL(/\/login$/)
})
