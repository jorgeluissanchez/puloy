"use client"

import { useRouter } from "next/navigation"
import { supabaseNavegador } from "@/platform/supabase"
import { TituloArqueado } from "@/shared/components/afiche"
import { GuardaRombos, RamoEsquina } from "@/shared/components/ilustraciones"
import { iniciarSesion } from "../api/iniciar-sesion"
import { FormLogin } from "../ui/form-login"

/**
 * La primera carga es la propia pantalla armándose en una sola secuencia (sin pantalla intermedia).
 * Sin autoregistro ni «olvidé mi contraseña»: las cuentas las crea la administración.
 */
export function LoginPage() {
  const router = useRouter()
  return (
    <div className="secuencia papel relative isolate grid min-h-dvh place-items-center overflow-hidden px-4 py-8">
      <RamoEsquina animada className="absolute -top-6 -left-6 -z-10 w-36 [animation-delay:250ms] sm:w-52 lg:w-72" />
      <RamoEsquina
        animada
        lado="derecha"
        className="absolute -right-6 -bottom-6 -z-10 w-36 rotate-180 [animation-delay:400ms] sm:w-52 lg:w-72"
      />
      <main className="grid w-full max-w-sm gap-4 sm:max-w-md">
        <header className="grid justify-items-center text-center">
          <p className="linea-mascara text-institucional text-sm font-semibold">
            <span className="animate-subir-linea block [animation-delay:300ms]">Carnaval de Barranquilla 2027</span>
          </p>
          <h1 className="sr-only">Noche de Orquestas</h1>
          <div className="animate-aparecer w-full [animation-delay:500ms] [animation-duration:700ms]">
            <TituloArqueado texto="Noche de Orquestas" className="text-institucional -mt-1" />
          </div>
          <p className="linea-mascara text-institucional mt-1 text-sm">
            <span className="animate-subir-linea block [animation-delay:800ms]">
              5 y 6 de febrero · Calificación del jurado
            </span>
          </p>
          <GuardaRombos className="animate-aparecer mt-4 h-2 w-40 [animation-delay:900ms]" />
        </header>
        <section
          aria-labelledby="titulo-ingreso"
          className="orla bg-card animate-aparecer grid gap-4 rounded-2xl p-6 shadow-lg [animation-delay:1000ms] [&_button[type=submit]]:h-12 [&_button[type=submit]]:w-full [&_input]:h-12"
        >
          <div className="grid gap-1">
            <h2 id="titulo-ingreso" className="text-xl">
              Ingresar
            </h2>
            <p className="text-muted-foreground text-sm">La orquesta ya afina. Falta tu nombre en la lista.</p>
          </div>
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
    </div>
  )
}
