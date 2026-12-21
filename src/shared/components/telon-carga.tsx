"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { CapaAfiche } from "./capa-afiche"
import { Marimonda } from "./marimonda"

// Cuántas partes de la página siguen cargando: cada <Cargando /> montado suma una.
let pendientes = 0
const oyentes = new Set<() => void>()
const avisar = () => {
  for (const o of oyentes) o()
}
const suscribir = (o: () => void) => {
  oyentes.add(o)
  return () => oyentes.delete(o)
}

/** Suma una carga en curso; devuelve con qué soltarla (una sola vez). */
export function registrarCarga() {
  pendientes++
  avisar()
  let suelta = false
  return () => {
    if (suelta) return
    suelta = true
    pendientes--
    avisar()
  }
}

/** Registra una carga en curso mientras el componente esté montado. */
export function useCargaPendiente() {
  useEffect(() => registrarCarga(), [])
}

// Tras la primera carga, el telón solo cubre esperas largas; las cortas se ven en la barra fina de arriba.
const RETRASO_MS = 600
const SALIDA_MS = 750
const CALMA_MS = 500

type Fase = "oculto" | "visible" | "saliendo"

/**
 * Pantalla de carga única: aparece si la página tarda más de 600 ms (o al abrir la app) y,
 * cuando todo llega, sube como un telón llevándose a la marimonda.
 */
export function TelonCarga() {
  const cargando = useSyncExternalStore(
    suscribir,
    () => pendientes > 0,
    () => true,
  )
  const [mostrado, setMostrado] = useState(true)
  const [saliendo, setSaliendo] = useState(false)

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    if (cargando) {
      if (saliendo) timers.push(setTimeout(() => setSaliendo(false), 0))
      if (!mostrado) timers.push(setTimeout(() => setMostrado(true), RETRASO_MS))
    } else if (mostrado) {
      // Espera a que la página quede quieta: entre el layout y sus Suspense hay huecos de un instante.
      timers.push(setTimeout(() => setSaliendo(true), CALMA_MS))
      timers.push(
        setTimeout(() => {
          setMostrado(false)
          setSaliendo(false)
        }, CALMA_MS + SALIDA_MS),
      )
    }
    return () => timers.forEach(clearTimeout)
  }, [cargando, mostrado, saliendo])

  const fase: Fase = !mostrado ? "oculto" : saliendo ? "saliendo" : "visible"
  if (fase === "oculto")
    return cargando ? (
      <div
        aria-hidden
        data-barra-carga
        className="barra-carga cinta-carnaval pointer-events-none fixed inset-x-0 top-0 z-[80] h-1"
      />
    ) : null
  return (
    <output
      data-cortina
      aria-live="polite"
      aria-busy={fase === "visible"}
      data-fase={fase}
      className="telon-carga fixed overflow-hidden data-[fase=saliendo]:pointer-events-none inset-0 z-[80] grid place-content-center justify-items-center gap-4 bg-white"
    >
      <CapaAfiche id="garabatos" className="pointer-events-none absolute -top-10 -right-16 w-72 rotate-12 opacity-80" />
      <CapaAfiche
        id="garabatos"
        className="pointer-events-none absolute -bottom-12 -left-16 w-72 -rotate-12 opacity-80"
      />
      <Marimonda className="h-auto w-36 md:w-40" />
      <p className="font-titulo text-institucional text-3xl">Cargando…</p>
      <svg
        viewBox="0 0 100 10"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-4 w-full"
      >
        <path d="M0 4 Q12 9 25 4 T50 4 T75 4 T100 4 V10 H0Z" fill="#E10600" />
      </svg>
    </output>
  )
}
