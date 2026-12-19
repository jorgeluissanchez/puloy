"use client"

import { supabaseNavegador } from "../supabase/navegador"

/** «Salir» del dock: puerta dibujada en rojo vivo, separada de la navegación. */
export function BotonCerrarSesion() {
  return (
    <button
      type="button"
      aria-label="Salir"
      className="inline-flex min-h-12 min-w-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-3 text-xs font-bold text-[#0D2436] hover:bg-[#FE0405]/10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0D2436] focus-visible:outline-dashed sm:flex-row sm:gap-2 sm:text-[0.9375rem]"
      onClick={async () => {
        await supabaseNavegador().auth.signOut()
        // Recarga completa: no queda en memoria nada de la sesión anterior (caché, formularios, rutas).
        window.location.assign("/login")
      }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="size-6 shrink-0"
      >
        <path stroke="#0D2436" d="M13.6 3.8c-2.6-.3-5.2-.2-7.8.2-.4 5.4-.3 10.8.1 16.1 2.6.3 5.2.3 7.7 0" />
        <path stroke="#E10600" d="M10 12.2c3.4-.2 6.9-.1 10.3.1M17 8.6l3.4 3.6-3.5 3.5" />
      </svg>
      Salir
    </button>
  )
}
