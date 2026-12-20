import { afterAll, afterEach, beforeAll } from "vitest"
import { reiniciarMocks } from "@/app/_composicion/reiniciar-mocks"
import { vaciarCookies } from "./api"
import { servidor } from "./servidor"

beforeAll(() => servidor.listen({ onUnhandledFrame: "error" }))
afterEach(() => {
  servidor.resetHandlers()
  reiniciarMocks()
  vaciarCookies()
})
afterAll(() => servidor.close())
