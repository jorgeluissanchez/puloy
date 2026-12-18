"use client"

import { useRouter } from "next/navigation"
import { supabaseNavegador } from "@/platform/supabase"
import { EscenaNocturna, imagenesEscena } from "@/shared/components/escena"
import { CapsulaFecha } from "@/shared/components/marca-carnaval"
import { iniciarSesion } from "../api/iniciar-sesion"
import { FormLogin } from "../ui/form-login"

/** Sin autoregistro ni «olvidé mi contraseña»: las cuentas las crea la administración. */
export function LoginPage() {
  const router = useRouter()
  return (
    <EscenaNocturna imagen={imagenesEscena.telon} prioridad className="min-h-dvh">
      <Telon />
      <main className="mx-auto grid min-h-dvh w-full max-w-5xl content-center gap-10 p-5 md:grid-cols-[1.1fr_1fr] md:items-center md:p-10">
        <div className="animate-entrada grid gap-4 [animation-delay:0.8s]">
          <p className="text-alegria text-sm font-semibold">Carnaval de Barranquilla 2027</p>
          <h1 className="text-[3rem] leading-[0.95] drop-shadow-[0_4px_24px_rgb(0_0_0/0.6)] md:text-[4.5rem]">
            Noche de Orquestas
          </h1>
          <p className="max-w-sm text-white/80">
            Las orquestas suben a la tarima. Tú pones la nota, criterio por criterio, desde tu celular.
          </p>
          <CapsulaFecha texto="Feb. 5 y 6" />
        </div>
        <section
          aria-labelledby="titulo-ingreso"
          className="animate-entrada bg-card text-card-foreground grid gap-4 rounded-3xl p-6 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7)] [animation-delay:1s] md:p-8"
        >
          <h2 id="titulo-ingreso" className="text-h2">
            Ingreso del jurado
          </h2>
          <FormLogin
            onEntrar={async (credenciales) => {
              const destino = await iniciarSesion(supabaseNavegador(), credenciales)
              router.replace(destino)
              router.refresh()
            }}
          />
          <p className="text-muted-foreground text-sm">
            ¿Olvidaste tu contraseña? Pídele una nueva a la administración del concurso.
          </p>
        </section>
      </main>
      <div aria-hidden className="cinta-carnaval absolute inset-x-0 bottom-0 h-1.5" />
    </EscenaNocturna>
  )
}

/** Telón rojo que se abre al cargar; solo transform, no tapa la interacción al terminar. */
function Telon() {
  const pliegues = "repeating-linear-gradient(90deg, rgb(0 0 0/0.28) 0 6px, transparent 6px 38px)"
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 flex">
      <div className="animate-telon-izq bg-tradicion h-full w-1/2" style={{ backgroundImage: pliegues }} />
      <div className="animate-telon-der bg-tradicion h-full w-1/2" style={{ backgroundImage: pliegues }} />
    </div>
  )
}
