"use client"

import { LogOut } from "lucide-react"
import { supabaseNavegador } from "../supabase/navegador"
import { Button } from "@/shared/ui/button"

export function BotonCerrarSesion() {
  return (
    <Button
      variant="ghost"
      aria-label="Salir"
      className="text-institucional size-12 sm:size-auto sm:h-12"
      onClick={async () => {
        await supabaseNavegador().auth.signOut()
        // Recarga completa: no queda en memoria nada de la sesión anterior (caché, formularios, rutas).
        window.location.assign("/login")
      }}
    >
      <LogOut aria-hidden />
      <span className="hidden sm:inline">Salir</span>
    </Button>
  )
}
