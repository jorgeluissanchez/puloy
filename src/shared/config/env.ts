const demo = process.env.NEXT_PUBLIC_DEMO === "true"

/** En demo, supabase-js habla con el simulador montado en `/demo-supabase` de la propia app. */
function urlSupabase(): string {
  const configurada = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (configurada) return configurada
  if (!demo) return "http://127.0.0.1:54321"
  const origen = typeof window === "undefined" ? `http://localhost:${process.env.PORT ?? 3000}` : window.location.origin
  return `${origen}/demo-supabase`
}

/** Variables públicas. Se nombran literalmente para que Next las inyecte en el cliente. */
export const env = {
  demo,
  get supabaseUrl() {
    return urlSupabase()
  },
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "clave-anon-de-demo",
}
