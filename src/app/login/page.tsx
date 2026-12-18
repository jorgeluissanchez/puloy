import type { Metadata } from "next"
import { LoginPage } from "@/modules/jurados-y-acceso"

export const metadata: Metadata = { title: "Ingreso" }

export default function Pagina() {
  return <LoginPage />
}
