import type { Route } from "next"
import { api, ErrorDeApi } from "@/platform/api"
import { ERROR_CREDENCIALES, type Credenciales } from "../model/credenciales"

export class CredencialesInvalidas extends Error {
  constructor() {
    super(ERROR_CREDENCIALES)
  }
}

/** Inicia sesión por `/api/auth/login` (cookie httpOnly) y devuelve a dónde ir según el rol. */
export async function iniciarSesion(credenciales: Credenciales): Promise<Route> {
  try {
    const { destino } = await api.post<{ destino: Route }>("/api/auth/login", credenciales)
    return destino
  } catch (error) {
    if (error instanceof ErrorDeApi && error.status < 500) throw new CredencialesInvalidas()
    throw error
  }
}

export async function cerrarSesion() {
  await api.post("/api/auth/logout")
}
