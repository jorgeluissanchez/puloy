"use client"

import { useRouter } from "next/navigation"
import { supabaseNavegador } from "@/platform/supabase"
import { MarcaCarnaval } from "@/shared/components/marca-carnaval"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { iniciarSesion } from "../api/iniciar-sesion"
import { FormLogin } from "../ui/form-login"

/** Sin autoregistro ni «olvidé mi contraseña»: las cuentas las crea la administración. */
export function LoginPage() {
  const router = useRouter()
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-md content-center gap-6 p-4">
      <MarcaCarnaval />
      <Card>
        <CardHeader>
          <CardTitle className="font-titulo text-h2">Ingreso</CardTitle>
        </CardHeader>
        <CardContent>
          <FormLogin
            onEntrar={async (credenciales) => {
              const destino = await iniciarSesion(supabaseNavegador(), credenciales)
              router.replace(destino)
              router.refresh()
            }}
          />
        </CardContent>
      </Card>
      <p className="text-muted-foreground text-center text-sm">
        ¿Olvidaste tu contraseña? Pídele una nueva a la administración del concurso.
      </p>
    </main>
  )
}
