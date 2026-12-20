import { reiniciarArchivos, reiniciarDatos } from "@/platform/backend-simulado"

export const reiniciarMocks = () => {
  reiniciarDatos()
  reiniciarArchivos()
}
