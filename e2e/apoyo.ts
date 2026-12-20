import { expect, type Locator, type Page } from "@playwright/test"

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

/** El dock se esconde al bajar en celular: el foco lo trae de vuelta, como con teclado. */
export async function salir(page: Page) {
  const boton = page.getByRole("button", { name: "Salir" })
  await boton.focus()
  await boton.click()
}

/** SelectTinta: abre la lista (role=listbox) y elige la opción por su nombre. */
export async function elegir(page: Page, disparador: Locator, opcion: string) {
  await disparador.click()
  await page.getByRole("option", { name: opcion, exact: true }).click()
}

export const CRITERIOS = [
  "Acoplamiento y ejecución musical",
  "Destreza vocal",
  "Originalidad y creatividad",
  "Puesta en escena",
  "Aceptación del público",
] as const

/** El botón principal de la barra fija de calificar (no el del diálogo de confirmación). */
export const botonEnviar = (page: Page) =>
  page.locator("[data-pie-calificar]").getByRole("button", { name: "Enviar calificación" })

/** Calificar va por pasos: un criterio por pantalla; al sellar la nota entra el siguiente. */
export async function calificarTodo(page: Page, nota: number, { tocar = false } = {}) {
  for (const criterio of CRITERIOS) {
    const placa = page.getByRole("radiogroup", { name: criterio }).getByText(String(nota), { exact: true })
    await (tocar ? placa.tap() : placa.click())
  }
  await expect(page.getByRole("heading", { name: "Revisar y enviar" })).toBeVisible()
}
