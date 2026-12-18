import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, renderHook, type RenderOptions } from "@testing-library/react"
import type { ReactNode } from "react"

export function crearQueryClientDePrueba() {
  return new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
}

function envoltorio(queryClient: QueryClient) {
  return function Envoltorio({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

export function renderConQuery(ui: ReactNode, opciones?: RenderOptions) {
  const queryClient = crearQueryClientDePrueba()
  return { queryClient, ...render(ui, { wrapper: envoltorio(queryClient), ...opciones }) }
}

export function renderHookConQuery<T>(hook: () => T) {
  const queryClient = crearQueryClientDePrueba()
  return { queryClient, ...renderHook(hook, { wrapper: envoltorio(queryClient) }) }
}
