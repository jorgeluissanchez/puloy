import { expect, test } from "@playwright/test"
import { entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(({ page }) => reiniciarSimulador(page))

const CAPTURAS = process.env.CAPTURAS
// PNG de 2 × 2 px: lo justo para que el navegador lo decodifique y lo pase a WEBP.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR4nGP8z8Dwn4GBgYGJgYGBAQAZJAH/0wqvcwAAAABJRU5ErkJggg==",
  "base64",
)

test("el admin sube la imagen al crear un evento y la ve en su tarjeta", async ({ page }, info) => {
  await entrarComo(page, "admin")
  await page.getByRole("button", { name: "Crear evento", exact: true }).click()
  const dialogo = page.getByRole("dialog")
  await dialogo.getByLabel("Nombre").fill("Noche con Foto")
  await dialogo.getByLabel("Inicio", { exact: true }).fill("05/03/2027")
  await dialogo.getByLabel("Fin", { exact: true }).fill("06/03/2027")
  await dialogo.getByLabel("Lugar").fill("Barranquilla")
  await dialogo
    .getByLabel("Imagen del evento (opcional)")
    .setInputFiles({ name: "afiche.png", mimeType: "image/png", buffer: PNG })
  await expect(dialogo.getByRole("img", { name: "Vista previa de la imagen del evento" })).toBeVisible()
  await expect(dialogo.getByRole("button", { name: "Cambiar" })).toBeEnabled()
  await expect(dialogo.getByRole("button", { name: "Quitar" })).toBeEnabled()
  if (CAPTURAS && info.project.name === "escritorio")
    for (const ancho of [390, 1366]) {
      await page.setViewportSize({ width: ancho, height: ancho === 390 ? 844 : 768 })
      await dialogo.locator(".cuerpo-modal").evaluate((cuerpo) => cuerpo.scrollTo({ top: cuerpo.scrollHeight }))
      await page.waitForTimeout(300)
      await page.screenshot({ path: `${CAPTURAS}/modal-imagen-${ancho}.png` })
    }
  await dialogo.getByRole("button", { name: "Crear evento" }).click()
  await expect(page.getByRole("heading", { name: "Noche con Foto", level: 1 })).toBeVisible()

  await page.goto("/admin")
  const foto = page.getByRole("img", { name: "Imagen de Noche con Foto" })
  await expect(foto).toBeVisible()
  await expect(foto).toHaveAttribute("src", /eventos%2F|eventos\//)
  expect(await foto.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
})

test("toda la tarjeta del evento lleva al evento, también la foto", async ({ page }) => {
  await entrarComo(page, "admin")
  const tarjeta = page.locator("article.boleta").filter({ hasText: "Noche de Orquestas 2027" })
  const caja = (await tarjeta.locator("img").first().boundingBox())!
  await page.mouse.click(caja.x + 40, caja.y + 120)
  await expect(page).toHaveURL(/\/admin\/eventos\/e-2027$/)
})

test("capturas del resumen del evento", async ({ page }, info) => {
  test.skip(!CAPTURAS || info.project.name !== "escritorio", "solo al pedir capturas")
  await entrarComo(page, "admin")
  for (const ancho of [390, 1060, 1366]) {
    await page.setViewportSize({ width: ancho, height: 900 })
    await page.goto("/admin/eventos/e-2027")
    await expect(page.getByText("calificaciones recibidas")).toBeVisible()
    await page.waitForTimeout(1500)
    await page.getByRole("heading", { name: "Así va la noche" }).evaluate((h) => h.scrollIntoView({ block: "start" }))
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${CAPTURAS}/resumen-${ancho}.png` })
  }
})
