"use client"

import { WifiOff } from "lucide-react"
import { useSyncExternalStore } from "react"

function suscribir(avisar: () => void) {
  window.addEventListener("online", avisar)
  window.addEventListener("offline", avisar)
  return () => {
    window.removeEventListener("online", avisar)
    window.removeEventListener("offline", avisar)
  }
}

/** Sin señal en el recinto: se dice en el momento, antes de que el jurado toque «Enviar». */
export function AvisoConexion() {
  const enLinea = useSyncExternalStore(
    suscribir,
    () => navigator.onLine,
    () => true,
  )
  return (
    <output aria-live="polite" className="block empty:hidden">
      {enLinea ? null : (
        <p className="bg-alegria text-institucional flex items-center justify-center gap-2 px-4 py-2 text-center text-sm font-semibold">
          <WifiOff className="size-4 shrink-0" aria-hidden />
          Sin conexión. Puedes seguir eligiendo notas; se guardan en este equipo. Envía cuando vuelva la señal.
        </p>
      )}
    </output>
  )
}
