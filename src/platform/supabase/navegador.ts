"use client"

import { createBrowserClient } from "@supabase/ssr"
import { env } from "@/shared/config/env"
import type { Database } from "./database.types"

let cliente: ReturnType<typeof createBrowserClient<Database>> | undefined

/** Cliente de supabase para Client Components (singleton). RLS protege los datos. */
export function supabaseNavegador() {
  cliente ??= createBrowserClient<Database>(env.supabaseUrl, env.supabaseAnonKey)
  return cliente
}

export type ClienteSupabase = ReturnType<typeof supabaseNavegador>
