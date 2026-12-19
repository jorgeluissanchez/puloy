"use client"

import { useRouter } from "next/navigation"
import { type CSSProperties, useEffect, useRef, useState } from "react"
import { supabaseNavegador } from "@/platform/supabase"
import { iniciarSesion } from "../api/iniciar-sesion"
import { CapaAfiche, ORBITA, ORBITA_VERTICAL } from "../ui/capas-afiche"
import { FormLogin } from "../ui/form-login"

const CLAVE_INTRO = "puloy:intro-login"
const DURACION_AFICHE = 1400
const PIXEL_VACIO = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
const ALT = "Afiche oficial del Carnaval de Barranquilla 2027, del 6 al 9 de febrero"

/**
 * El afiche oficial por capas sueltas (escena, logo, titular, fecha, lema y cada mariposa) compuestas con CSS:
 * en horizontal con la escena a la izquierda; en vertical sin ella (ni se descarga). Siempre cabe en 100dvh. Primero se ve el titular y la fecha;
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
    <main className="pantalla-login relative grid overflow-x-clip bg-white landscape:md:grid-cols-[auto_minmax(0,1fr)]">
      <picture className="hidden landscape:md:block">
        {/* En vertical el <img> queda oculto y esta fuente vacía evita que el navegador descargue la escena. */}
        <source media="(orientation: portrait), (max-width: 767px)" srcSet={PIXEL_VACIO} />
        <img
          src="/ilustraciones/afiche/capas/escena.svg"
          alt={ALT}
          width={489}
          height={613}
          draggable={false}
          className="h-dvh w-auto max-w-[48vw] object-contain object-left-bottom select-none"
        />
      </picture>

      <div className="relative isolate flex flex-col items-center justify-center gap-[clamp(0.75rem,3.5dvh,2.5rem)] px-[clamp(1.25rem,8vw,6rem)] pt-[max(clamp(1rem,4dvh,3rem),env(safe-area-inset-top))] pb-[max(clamp(1rem,4dvh,3rem),env(safe-area-inset-bottom))]">
        {ORBITA_VERTICAL.map((m, n) => (
          <CapaAfiche
            key={m.id}
            id={m.id}
            className={`pointer-events-none absolute -z-10 landscape:md:hidden ${ingreso ? "mariposas-flotan" : ""}`}
            style={
              {
                [m.lado]: "0.75rem",
                top: m.top,
                width: "clamp(2.75rem,12vw,5rem)",
                rotate: `${m.giro}deg`,
                "--vuelo": `${8 + ((n * 1.7) % 5)}s`,
                "--vuelo-retraso": `${-n * 1.3}s`,
              } as CSSProperties
            }
          />
        ))}
        {ORBITA.map((m, n) => (
          <CapaAfiche
            key={m.id}
            id={m.id}
            className={`pointer-events-none absolute -z-10 ${m.escritorio ? "hidden landscape:lg:block" : "hidden landscape:md:block"} ${ingreso ? "mariposas-flotan" : ""}`}
            style={
              {
                [m.lado]: m.borde,
                top: m.top,
                width: `min(${m.ancho}, 14dvh)`,
                rotate: `${m.giro}deg`,
                "--vuelo": `${8 + ((n * 1.7) % 5)}s`,
                "--vuelo-retraso": `${-n * 1.3}s`,
              } as CSSProperties
            }
          />
        ))}

        <CapaAfiche
          id="logo-alcaldia"
          alt="Alcaldía de Barranquilla"
          className="w-[min(100%,clamp(10rem,48dvh,28rem))] shrink-0"
        />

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
            <h1 className="font-titulo text-institucional mb-1 text-[clamp(1.75rem,min(9vw,5.5dvh),3.4rem)] leading-[0.95]">
              <span className="inline-block -rotate-2">Noche</span>{" "}
              <span className="inline-block translate-y-1 rotate-1">de</span>{" "}
              <span className="inline-block -rotate-1">Orquestas</span>
            </h1>
            <p className="text-institucional mb-[clamp(0.5rem,2.5dvh,1.25rem)] text-base font-semibold">
              Calificación del jurado · 5 y 6 de febrero
            </p>
            <FormLogin
              onEntrar={async (credenciales) => {
                const destino = await iniciarSesion(supabaseNavegador(), credenciales)
                router.replace(destino)
                router.refresh()
              }}
            />
            <p className="text-muted-foreground mt-[clamp(0.5rem,2dvh,1rem)] text-sm">
              ¿Olvidaste tu contraseña? Pídela a la organización.
            </p>
          </div>
        </div>

        <CapaAfiche id="lema" alt="A otro nivel" className="w-[min(16rem,62%,clamp(7rem,30dvh,16rem))] shrink-0" />
      </div>
    </main>
  )
}
