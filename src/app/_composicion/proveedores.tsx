"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useState, type ReactNode } from "react"
import { TelonCarga } from "@/shared/components/telon-carga"
import { Toaster } from "@/shared/ui/sonner"

export function Proveedores({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 15_000, retry: 1, refetchOnWindowFocus: true } } }),
  )
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <TelonCarga />
      <Toaster richColors position="top-center" />
    </QueryClientProvider>
  )
}
