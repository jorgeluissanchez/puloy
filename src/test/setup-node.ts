import { afterAll, afterEach, beforeAll } from "vitest"
import { reiniciarMocks } from "@/app/_composicion/reiniciar-mocks"
import { servidor } from "./servidor"

beforeAll(() => servidor.listen({ onUnhandledFrame: "error" }))
afterEach(() => {
  servidor.resetHandlers()
  reiniciarMocks()
})
afterAll(() => servidor.close())
