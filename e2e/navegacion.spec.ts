import { expect, test, type Page } from "@playwright/test"
import { entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(({ page }) => reiniciarSimulador(page))

type Vigia = { cortinas: number; vacios: number }

/** Vigila cada cambio del DOM: cuenta si sale la cortina de carga o si la pantalla del evento queda vacía. */
async function vigilar(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { vigiaCarga: Vigia }
    w.vigiaCarga = { cortinas: 0, vacios: 0 }
    const revisar = () => {
      if (document.querySelector("[data-cortina]")) w.vigiaCarga.cortinas++
      const pantalla = document.querySelector<HTMLElement>("[data-pantalla-evento]")
      if (!pantalla || pantalla.innerText.trim() === "") w.vigiaCarga.vacios++
    }
    new MutationObserver(revisar).observe(document.body, { childList: true, subtree: true, characterData: true })
  })
}

const vigia = (page: Page) => page.evaluate(() => (window as unknown as { vigiaCarga: Vigia }).vigiaCarga)

const frenar = (page: Page, patron: string, ms: number) =>
  page.route(patron, async (r) => {
    await new Promise((ok) => setTimeout(ok, ms))
    await r.continue()
  })

async function abrirEvento(page: Page, ruta = "/admin/eventos/e-2027", { entrar = true } = {}) {
  if (entrar) await entrarComo(page, "admin")
  await page.goto(ruta)
  await expect(page.locator("[data-pantalla-evento]")).not.toBeEmpty()
  await expect(page.locator("[data-cortina]")).toHaveCount(0, { timeout: 10_000 })
  return page.getByRole("navigation", { name: "Secciones del evento" })
}

const SECCIONES = [
  { enlace: /^Programa/, url: /\/programa$/ },
  { enlace: /^Jurados/, url: /\/jurados$/ },
  { enlace: /^Calificaciones/, url: /\/calificaciones$/ },
  { enlace: /^Resultados/, url: /\/resultados$/ },
  { enlace: /^Resumen/, url: /\/e-2027$/ },
] as const

for (const retraso of [0, 400]) {
  test(`entre pestañas del evento no hay cortina ni pantalla vacía (red +${retraso} ms)`, async ({ page }) => {
    const nav = await abrirEvento(page)
    if (retraso) await frenar(page, "**/api/**", retraso)
    await vigilar(page)

    for (const s of SECCIONES) {
      await nav.getByRole("link", { name: s.enlace }).click()
      await expect(page).toHaveURL(s.url)
      await expect(nav.getByRole("link", { name: s.enlace })).toHaveAttribute("aria-current", "page")
    }
    await nav.getByRole("link", { name: /^Resultados/ }).click()
    await expect(page.getByRole("article", { name: /^Ranking de / }).first()).toBeVisible()
    expect(await vigia(page)).toEqual({ cortinas: 0, vacios: 0 })
  })
}

test("si los datos del destino aún no llegan, la pantalla actual se queda hasta que estén", async ({ page }) => {
  await entrarComo(page, "admin")
  // El ranking tarda: la precarga sigue en vuelo cuando se pulsa «Resultados».
  await frenar(page, "**/api/eventos/*/ranking", 450)
  const nav = await abrirEvento(page, "/admin/eventos/e-2027/programa", { entrar: false })
  await vigilar(page)
  const enlace = nav.getByRole("link", { name: /^Resultados/ })
  await enlace.click()
  await expect(page.getByRole("article", { name: /^Ranking de / }).first()).toBeVisible()
  expect(await vigia(page)).toEqual({ cortinas: 0, vacios: 0 })
})

test("la cinta del título no tapa la boleta y toda la boleta navega", async ({ page }) => {
  await entrarComo(page, "admin")
  const boleta = page.locator("article.boleta").first()
  await expect(boleta).toBeVisible()
  const [alto, cinta] = await Promise.all([
    boleta.evaluate((el) => el.getBoundingClientRect().height),
    boleta.locator("[data-cinta]").evaluate((el) => el.getBoundingClientRect().height),
  ])
  expect(cinta).toBeGreaterThan(0)
  // Mide lo que su texto (título en dos líneas + lugar en tablet ≈ 46 %); el fallo era la boleta entera.
  expect(cinta / alto).toBeLessThan(0.55)
  await expect(boleta.getByRole("link").first()).toBeVisible()
  await boleta.click({ position: { x: 60, y: 30 } })
  await expect(page).toHaveURL(/\/admin\/eventos\/[^/]+$/)
})

test("cada sección del evento abre sin errores en consola", async ({ page }) => {
  const errores: string[] = []
  page.on("pageerror", (e) => errores.push(e.message))
  page.on("console", (m) => {
    if (m.type() === "error") errores.push(m.text())
  })
  const nav = await abrirEvento(page)
  for (const s of SECCIONES) {
    await nav.getByRole("link", { name: s.enlace }).click()
    await expect(page).toHaveURL(s.url)
    await expect(page.locator("[data-pantalla-evento]")).not.toBeEmpty()
  }
  for (const ruta of ["programa", "jurados", "calificaciones", "resultados"]) {
    await page.goto(`/admin/eventos/e-2027/${ruta}`)
    await expect(page.locator("[data-pantalla-evento]")).not.toBeEmpty()
  }
  expect(errores).toEqual([])
})
