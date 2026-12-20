import { expect, test } from "@playwright/test"
import { entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(async ({ page }) => reiniciarSimulador(page))

/** El navegador solo habla con /api (BFF): ninguna petición sale a Supabase y la sesión no es legible desde JS. */
test("el navegador no llama a Supabase y la cookie de sesión es httpOnly", async ({ page, context }) => {
  const aSupabase: string[] = []
  page.on("request", (r) => {
    const url = new URL(r.url())
    if (
      url.pathname.startsWith("/demo-supabase") ||
      url.pathname.includes("/rest/v1/") ||
      url.pathname.includes("/auth/v1/")
    )
      aSupabase.push(url.pathname)
  })
  await entrarComo(page, "admin")
  await page.goto("/admin/eventos/e-2027/programa")
  await expect(page.getByRole("heading").first()).toBeVisible()
  expect(aSupabase).toEqual([])

  const sesion = (await context.cookies()).filter((c) => c.name.includes("auth-token"))
  expect(sesion.length).toBeGreaterThan(0)
  for (const cookie of sesion) expect(cookie.httpOnly).toBe(true)
  expect(await page.evaluate(() => document.cookie)).not.toContain("auth-token")
})

test("sin sesión /api responde 401", async ({ request }) => {
  expect((await request.get("/api/eventos")).status()).toBe(401)
})
