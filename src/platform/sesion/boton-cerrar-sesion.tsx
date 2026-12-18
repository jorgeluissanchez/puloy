"use client"

import { LogOut } from "lucide-react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { supabaseNavegador } from "../supabase/navegador"
import { Button } from "@/shared/ui/button"

export function BotonCerrarSesion() {
  const router = useRouter()
  const queryClient = useQueryClient()
  return (
    <Button
      variant="ghost"
      onClick={async () => {
        await supabaseNavegador().auth.signOut()
        queryClient.clear()
        router.replace("/login")
        router.refresh()
      }}
    >
      <LogOut aria-hidden />
      Salir
    </Button>
  )
}
