import { expect, test, type Page } from "@playwright/test"
import { entrarComo, reiniciarSimulador } from "./apoyo"

test.beforeEach(({ page }) => reiniciarSimulador(page))

/** Cada glifo, el collar y el «…» de cada placa caen dentro de la silueta, a 6 px o más de la tinta del borde. */
async function fueraDelArea(page: Page) {
  return page.evaluate(() => {
    const MARGEN = 6
    const malos: string[] = []
    for (const placa of document.querySelectorAll<HTMLElement>(".group\\/placa")) {
      if (!placa.offsetParent) continue
      const silueta = placa.querySelector<SVGPathElement>(":scope > svg > path")!
      const svg = silueta.ownerSVGElement!
      const aSvg = svg.getScreenCTM()!.inverse()
      const dentro = (x: number, y: number) => {
        const p = new DOMPoint(x, y).matrixTransform(aSvg)
        return silueta.isPointInFill(new DOMPoint(p.x, p.y) as unknown as SVGPoint)
      }
      const cajas: Array<[string, DOMRect]> = []
      const recorrido = document.createTreeWalker(placa, NodeFilter.SHOW_TEXT)
      for (let n = recorrido.nextNode(); n; n = recorrido.nextNode()) {
        if (!n.textContent?.trim() || n.parentElement?.closest(".sr-only, [hidden]")) continue
        const r = document.createRange()
        r.selectNodeContents(n)
        for (const c of r.getClientRects()) if (c.width > 0) cajas.push([n.textContent.trim(), c])
      }
      for (const el of placa.querySelectorAll("svg:not(:scope > svg)")) {
        const c = el.getBoundingClientRect()
        if (c.width > 0) cajas.push([el.closest("button")?.getAttribute("aria-label") ?? "ícono o collar", c])
      }
      for (const [texto, c] of cajas) {
        const esquinas = [
          [c.left - MARGEN, c.top - MARGEN],
          [c.right + MARGEN, c.top - MARGEN],
          [c.left - MARGEN, c.bottom + MARGEN],
          [c.right + MARGEN, c.bottom + MARGEN],
        ] as const
        if (esquinas.some(([x, y]) => !dentro(x, y))) malos.push(texto.slice(0, 30))
      }
    }
    return malos
  })
}

for (const [ancho, alto] of [
  [1366, 768],
  [390, 844],
] as const) {
  test(`ningún texto de las placas del Programa queda bajo el borde a ${ancho}px`, async ({ page }, info) => {
    test.skip(info.project.name !== "escritorio", "el ancho lo fija el test")
    await page.setViewportSize({ width: ancho, height: alto })
    await entrarComo(page, "admin")
    await page.getByRole("link", { name: "Noche de Orquestas 2027" }).click()
    await page.getByRole("link", { name: /^Programa/ }).click()
    await expect(page.locator(".group\\/placa").first()).toBeVisible()
    const noches = page.locator("button[aria-pressed]").filter({ hasText: /de febrero/ })
    const tabs = ancho < 768 ? await noches.count() : 0
    expect(await fueraDelArea(page)).toEqual([])
    for (let i = 1; i < tabs; i++) {
      await noches.nth(i).click()
      expect(await fueraDelArea(page)).toEqual([])
    }
  })
}
