"use client"

import { useRouter } from "next/navigation"
import { type CSSProperties, useEffect, useRef, useState } from "react"
import { supabaseNavegador } from "@/platform/supabase"
import { iniciarSesion } from "../api/iniciar-sesion"
import { CapaAfiche, ORBITA, ORBITA_VERTICAL } from "../ui/capas-afiche"
import { FormLogin } from "../ui/form-login"

const CLAVE_INTRO = "puloy:intro-login"
const DURACION_AFICHE = 1400
const ALT = "Afiche oficial del Carnaval de Barranquilla 2027, del 6 al 9 de febrero"

/**
 * El afiche oficial por capas sueltas (escena, logo, titular, fecha, lema y cada mariposa) compuestas con CSS:
 * todo visible en vertical y en horizontal, con la misma caja desde el SSR. Primero se ve el titular y la fecha;
 * luego se despegan y en su hueco aparece el ingreso. Solo la primera vez por sesión; tocar o teclear la salta.
 */
export function LoginPage() {
  const router = useRouter()
  const [fase, setFase] = useState<"afiche" | "ingreso">("afiche")
  const raiz = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const terminar = (enfocar: boolean) => {
      setFase("ingreso")
      sessionStorage.setItem(CLAVE_INTRO, "1")
      if (enfocar) requestAnimationFrame(() => raiz.current?.querySelector<HTMLInputElement>("input")?.focus())
    }
    if (menosMovimiento || sessionStorage.getItem(CLAVE_INTRO)) return terminar(false)
    const saltar = () => terminar(true)
    const reloj = window.setTimeout(() => terminar(false), DURACION_AFICHE)
    window.addEventListener("pointerdown", saltar, { once: true })
    window.addEventListener("keydown", saltar, { once: true })
    return () => {
      window.clearTimeout(reloj)
      window.removeEventListener("pointerdown", saltar)
      window.removeEventListener("keydown", saltar)
    }
  }, [])

  const ingreso = fase === "ingreso"

  return (
    <main className="relative grid min-h-dvh bg-white landscape:md:grid-cols-[auto_minmax(0,1fr)]">
      <div className="relative flex justify-center px-4 pt-[max(1rem,env(safe-area-inset-top))] landscape:md:sticky landscape:md:top-0 landscape:md:h-dvh landscape:md:p-0">
        {ORBITA_VERTICAL.map((m, n) => (
          <CapaAfiche
            key={m.id}
            id={m.id}
            className={`pointer-events-none absolute landscape:md:hidden ${ingreso ? "mariposas-flotan" : ""}`}
            style={
              {
                [m.lado]: "max(1.5rem, calc(50% - 19dvh * 489 / 613 - 8.5rem))",
                top: m.top,
                width: "clamp(3.75rem,16vw,7rem)",
                rotate: `${m.giro}deg`,
                "--vuelo": `${8 + ((n * 1.7) % 5)}s`,
                "--vuelo-retraso": `${-n * 1.3}s`,
              } as CSSProperties
            }
          />
        ))}
        <CapaAfiche
          id="escena"
          alt={ALT}
          preload
          className="h-[38dvh] w-auto max-w-full landscape:md:h-dvh landscape:md:max-w-[48vw] landscape:md:object-contain landscape:md:object-left-bottom"
        />
      </div>

      <div className="relative isolate flex flex-col items-center justify-center gap-[clamp(1.5rem,5dvh,3rem)] px-[clamp(1.5rem,8vw,6rem)] pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] landscape:md:py-[5dvh]">
        {ORBITA.map((m, n) => (
          <CapaAfiche
            key={m.id}
            id={m.id}
            className={`pointer-events-none absolute -z-10 ${m.escritorio ? "hidden landscape:lg:block" : "hidden landscape:md:block"} ${ingreso ? "mariposas-flotan" : ""}`}
            style={
              {
                [m.lado]: m.borde,
                top: m.top,
                width: m.ancho,
                rotate: `${m.giro}deg`,
                "--vuelo": `${8 + ((n * 1.7) % 5)}s`,
                "--vuelo-retraso": `${-n * 1.3}s`,
              } as CSSProperties
            }
          />
        ))}

        <CapaAfiche id="logo-alcaldia" alt="Alcaldía de Barranquilla" className="w-full max-w-[28rem]" />

        <div className="grid w-full max-w-[28rem]">
          <div className="col-start-1 row-start-1 grid content-center gap-4 self-center" aria-hidden>
            {ingreso ? null : (
              <>
                <CapaAfiche id="titular" className="mx-auto w-[min(22rem,90%)]" />
                <CapaAfiche id="fecha" className="mx-auto w-[min(20rem,80%)]" />
              </>
            )}
          </div>
          <div
            ref={raiz}
            inert={!ingreso}
            className={`col-start-1 row-start-1 ${ingreso ? "entrada-ingreso" : "opacity-0"}`}
          >
            <h1 className="font-titulo text-institucional mb-1 text-[2.4rem] leading-[0.95] md:text-[clamp(2rem,3vw,3.4rem)]">
              <span className="inline-block -rotate-2">Noche</span>{" "}
              <span className="inline-block translate-y-1 rotate-1">de</span>{" "}
              <span className="inline-block -rotate-1">Orquestas</span>
            </h1>
            <p className="text-institucional mb-5 text-base font-semibold">
              Calificación del jurado · 5 y 6 de febrero
            </p>
            <FormLogin
              onEntrar={async (credenciales) => {
                const destino = await iniciarSesion(supabaseNavegador(), credenciales)
                router.replace(destino)
                router.refresh()
              }}
            />
            <p className="text-muted-foreground mt-4 text-sm">¿Olvidaste tu contraseña? Pídela a la organización.</p>
          </div>
        </div>

        <CapaAfiche id="lema" alt="A otro nivel" className="w-[min(16rem,62%)]" />
      </div>
    </main>
  )
}
