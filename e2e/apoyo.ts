import { expect, type Page } from "@playwright/test"

export const CONTRASENA_ADMIN = "Admin2027!"
export const CONTRASENA_JURADO = "Jurado2027!"

/** Vuelve el simulador a la semilla: cada test arranca igual. */
export async function reiniciarSimulador(page: Page) {
  const respuesta = await page.request.post("/demo-supabase/__reiniciar")
  expect(respuesta.status()).toBe(204)
}

export async function entrarComo(page: Page, usuario: string) {
  await page.goto("/login")
  await page.getByLabel("Usuario").fill(usuario)
  await page.getByLabel("Contraseña").fill(usuario === "admin" ? CONTRASENA_ADMIN : CONTRASENA_JURADO)
  await page.getByRole("button", { name: "Entrar" }).click()
  await expect(page).toHaveURL(usuario === "admin" ? /\/admin$/ : /\/jurado$/)
}
