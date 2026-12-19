import { defineConfig, devices } from "@playwright/test"

const PUERTO = 3100
const BASE = `http://localhost:${PUERTO}`

/**
 * e2e contra el backend simulado (MSW detrás de /demo-supabase), en Chrome a 3 tamaños (RNF: celular, tablet, computador).
 * Un solo worker: el simulador es un estado compartido y cada test lo reinicia.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: BASE, trace: "retain-on-failure", locale: "es-CO", timezoneId: "America/Bogota" },
  projects: [
    { name: "celular", use: { ...devices["Pixel 7"] } },
    // iPhone 13 con el motor de Chrome (táctil, 390 × 664): el recorrido del jurado con el pulgar.
    {
      name: "iphone-13",
      testMatch: /(calificar|calificar-tactil|acceso)\.spec\.ts/,
      use: { ...devices["iPhone 13"], browserName: "chromium", defaultBrowserType: "chromium" },
    },
    {
      name: "tablet",
      use: { ...devices["Desktop Chrome"], viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true },
    },
    { name: "escritorio", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `pnpm build && pnpm start -p ${PUERTO}`,
    url: `${BASE}/login`,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
    env: { NEXT_PUBLIC_DEMO: "true", PORT: String(PUERTO) },
  },
})
