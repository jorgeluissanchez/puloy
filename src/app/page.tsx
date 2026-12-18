import { redirect } from "next/navigation"

/** El proxy decide según la sesión; si llega aquí, no hay sesión. */
export default function Inicio() {
  redirect("/login")
}
