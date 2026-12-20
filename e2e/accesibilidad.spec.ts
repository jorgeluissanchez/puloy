import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { botonEnviar, CRITERIOS, calificarTodo, entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await reiniciarSimulador(page)
})

/** WCAG 2.1 A y AA. Sin excepciones: una violación nueva rompe el e2e. */
async function revisar(page: Page, ruta?: string) {
  if (ruta) await page.goto(ruta)
  await page.waitForLoadState("networkidle")
  await expect(page.locator("[aria-busy='true']")).toHaveCount(0)
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()
  const resumen = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)
  expect(resumen, `axe en ${page.url()}`).toEqual([])
}

test("axe: ingreso", async ({ page }) => {
  await revisar(page, "/login")
})

test("axe: pantallas del jurado", async ({ page }) => {
  await entrarComo(page, "atorres")
  for (const ruta of [
    "/jurado",
    "/jurado/eventos/e-2027/agrupaciones/g-01",
    "/jurado/eventos/e-2027/agrupaciones/g-09",
    "/jurado/eventos/e-2027/agrupaciones/g-04",
    "/jurado/eventos/e-2027/ranking",
  ])
    await revisar(page, ruta)
})

test("axe: pantallas del administrador", async ({ page }) => {
  await entrarComo(page, "admin")
  for (const ruta of [
    "/admin",
    "/admin/jurados",
    "/admin/eventos/e-2027",
    "/admin/eventos/e-2027/programa",
    "/admin/eventos/e-2027/jurados",
    "/admin/eventos/e-2027/calificaciones",
    "/admin/eventos/e-2027/resultados",
    "/admin/eventos/e-2027/agrupaciones/g-01",
  ])
    await revisar(page, ruta)
})

test("teclado: califica, confirma en un diálogo que atrapa el foco y Esc lo cierra", async ({ page, isMobile }) => {
  test.skip(isMobile, "El recorrido con teclado se prueba en escritorio")
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-01")

  await page.keyboard.press("Tab")
  await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused()

  for (const criterio of CRITERIOS) {
    const radio = page.getByRole("radiogroup", { name: criterio }).getByRole("radio", { name: "7" })
    await radio.focus()
    await page.keyboard.press("Space")
    await expect(radio).toBeChecked()
  }
  await expect(page.getByRole("heading", { name: "Revisar y enviar" })).toBeVisible()

  const enviar = botonEnviar(page)
  await enviar.focus()
  await page.keyboard.press("Enter")
  const dialogo = page.getByRole("alertdialog")
  await expect(dialogo).toBeVisible()
  await revisar(page)
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab")
    await expect(dialogo.locator("button:focus")).toHaveCount(1)
  }
  await page.keyboard.press("Escape")
  await expect(dialogo).toHaveCount(0)
  await expect(page.getByLabel("Puntaje")).toContainText("77.78")
})

test("las notas sobreviven a una recarga antes de enviar", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-01")
  await page.getByRole("button", { name: /Criterio 2: Destreza vocal/ }).click()
  await page.getByRole("radiogroup", { name: "Destreza vocal" }).getByText("6", { exact: true }).click()
  await page.getByRole("button", { name: /Criterio 2: Destreza vocal/ }).click()
  await expect(page).toHaveURL(/paso=2/)
  await page.reload()
  await expect(page.getByRole("radiogroup", { name: "Destreza vocal" }).getByRole("radio", { name: "6" })).toBeChecked()
})

test("sin red no se pierden las notas y se puede reintentar", async ({ page }) => {
  await entrarComo(page, "atorres")
  await page.goto("/jurado/eventos/e-2027/agrupaciones/g-01")
  await calificarTodo(page, 8)
  await botonEnviar(page).click()

  await page.route("**/api/calificar/*/calificaciones", (ruta) =>
    ruta.request().method() === "POST" ? ruta.abort("internetdisconnected") : ruta.continue(),
  )
  await page.getByRole("alertdialog").getByRole("button", { name: "Enviar calificación" }).click()
  await expect(page.getByRole("alert").filter({ hasText: "No hay conexión" })).toBeVisible()
  await expect(page.getByLabel("Puntaje")).toContainText("88.89")

  await page.unroute("**/api/calificar/*/calificaciones")
  await page.getByRole("button", { name: "Reintentar" }).click()
  await expect(page.getByRole("heading", { name: "Calificación enviada" })).toBeVisible()
})
