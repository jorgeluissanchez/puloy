/** Variables públicas del navegador. Supabase ya no está aquí: el navegador solo habla con `/api`. */
export const env = {
  demo: process.env.NEXT_PUBLIC_DEMO === "true",
}
