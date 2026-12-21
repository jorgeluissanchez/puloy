"use client"

import type { Route } from "next"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, useTransition, type ComponentProps, type MouseEvent } from "react"
import { useQueryClient, type FetchQueryOptions, type QueryClient } from "@tanstack/react-query"
import { registrarCarga } from "./telon-carga"

// eslint-disable-next-line typescript/no-explicit-any -- cada consulta trae sus propios tipos; aquí solo se precargan.
export type ConsultaPrecargable = FetchQueryOptions<any, any, any, any>

const ESPERA_MAXIMA_MS = 10_000
// Consultas con staleTime 0 (ranking) no se repiden en cada hover: basta con datos de hace unos segundos.
const RECIENTE_MS = 5_000

function precargar(queryClient: QueryClient, consultas: readonly ConsultaPrecargable[] = []) {
  for (const c of consultas) {
    const estado = queryClient.getQueryState(c.queryKey)
    if (estado?.fetchStatus === "fetching" || Date.now() - (estado?.dataUpdatedAt ?? 0) < RECIENTE_MS) continue
    void queryClient.prefetchQuery(c)
  }
}

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  href: Route
  /** Lo que lee la pantalla destino: se pide al acercarse y se espera antes de navegar. */
  consultas?: () => readonly ConsultaPrecargable[]
}

/**
 * Enlace que no deja ver una pantalla a medio cargar: precarga los datos del destino (visible, hover, foco)
 * y, al pulsar, mantiene la actual hasta que lleguen. Si tarda, el telón global avisa (ver `TelonCarga`).
 */
export function EnlacePrecargado({ href, consultas, onClick, onMouseEnter, onFocus, onTouchStart, ...resto }: Props) {
  const queryClient = useQueryClient()
  const router = useRouter()
  const ref = useRef<HTMLAnchorElement>(null)
  const [esperando, setEsperando] = useState(false)
  const [navegando, iniciar] = useTransition()

  const consultasRef = useRef(consultas)
  useEffect(() => {
    consultasRef.current = consultas
  })

  const alAcercarse = () => precargar(queryClient, consultasRef.current?.())

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return
      io.disconnect()
      precargar(queryClient, consultasRef.current?.())
    })
    io.observe(el)
    return () => io.disconnect()
  }, [queryClient])

  async function alPulsar(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e)
    const lista = consultas?.() ?? []
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (lista.every((c) => queryClient.getQueryState(c.queryKey)?.status === "success")) return
    e.preventDefault()
    setEsperando(true)
    const soltar = registrarCarga()
    try {
      await Promise.race([
        Promise.allSettled(lista.map((c) => queryClient.prefetchQuery(c))),
        new Promise((r) => setTimeout(r, ESPERA_MAXIMA_MS)),
      ])
    } finally {
      iniciar(() => router.push(href))
      soltar()
      setEsperando(false)
    }
  }

  const pendiente = esperando || navegando
  return (
    <Link
      ref={ref}
      href={href}
      onClick={(e) => void alPulsar(e)}
      onMouseEnter={(e) => {
        alAcercarse()
        onMouseEnter?.(e)
      }}
      onFocus={(e) => {
        alAcercarse()
        onFocus?.(e)
      }}
      onTouchStart={(e) => {
        alAcercarse()
        onTouchStart?.(e)
      }}
      data-pendiente={pendiente || undefined}
      aria-busy={pendiente || undefined}
      {...resto}
    />
  )
}
