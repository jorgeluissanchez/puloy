"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useEffect, useId, useState, useSyncExternalStore } from "react"
import { BotonSello } from "./boton-sello"
import { CapaAfiche } from "./capa-afiche"
import { MarcoTinta } from "./marco-tinta"
import { useCargaPendiente } from "./telon-carga"

/** Marca una parte de la página como pendiente: la carga se ve una sola vez, en el telón global. */
export function Cargando(_props: { texto?: string }) {
  useCargaPendiente()
  return null
}

// Varias secciones que fallan a la vez → un solo aviso: solo lo pinta la primera montada.
const montados: string[] = []
const oyentes = new Set<() => void>()
const avisar = () => oyentes.forEach((o) => o())
const suscribir = (oyente: () => void) => {
  oyentes.add(oyente)
  return () => oyentes.delete(oyente)
}

function useEsElPrimero(id: string) {
  useEffect(() => {
    montados.push(id)
    avisar()
    return () => {
      montados.splice(montados.indexOf(id), 1)
      avisar()
    }
  }, [id])
  return useSyncExternalStore(
    suscribir,
    () => montados[0] === id,
    () => true,
  )
}

/** Aviso de carnaval cuando una lectura falla; «Reintentar» vuelve a pedir todas las consultas con error. */
export function ErrorDeCarga({
  mensaje = "No pudimos traer estos datos. Puede ser la conexión: revisa que tengas internet y vuelve a intentarlo.",
  error,
  onReintentar,
}: {
  mensaje?: string
  error?: unknown
  onReintentar?: () => unknown
}) {
  const id = useId()
  const primero = useEsElPrimero(id)
  const queryClient = useQueryClient()
  const [reintentando, setReintentando] = useState(false)

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const fallidas = queryClient
      .getQueryCache()
      .getAll()
      .filter((q) => q.state.status === "error")
    console.error("ErrorDeCarga:", error ?? fallidas.map((q) => ({ clave: q.queryKey, error: q.state.error })))
  }, [error, queryClient])

  if (!primero) return null

  async function reintentar() {
    setReintentando(true)
    try {
      await (onReintentar?.() ??
        queryClient.refetchQueries({ type: "active", predicate: (q) => q.state.status === "error" }))
    } finally {
      setReintentando(false)
    }
  }

  return (
    <MarcoTinta
      semilla="error-de-carga"
      as="section"
      aria-live="polite"
      className="grid justify-items-center gap-3 text-center text-[#0D2436]"
    >
      <CapaAfiche id="torito" className="w-20" />
      <h2 className="font-titulo text-3xl leading-none text-balance text-[#E10600]">Se nos fue la música</h2>
      <p className="max-w-prose text-lg text-balance">{mensaje}</p>
      <BotonSello onClick={() => void reintentar()} cargando={reintentando} textoCargando="Reintentando…">
        Reintentar
      </BotonSello>
    </MarcoTinta>
  )
}
