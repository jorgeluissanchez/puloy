"use server"

import { supabaseServidor } from "@/platform/supabase/servidor"
import { supabaseServicio } from "@/platform/supabase/servicio"
import { esquemaJurado, type ValoresJurado } from "../model/jurado"
import { crearJuradoCon, nuevaContrasenaCon, type Resultado } from "./cuentas"

const clientes = async () => ({ sesion: await supabaseServidor(), servicio: supabaseServicio() })

export async function crearJurado(valores: ValoresJurado): Promise<Resultado> {
  const validos = esquemaJurado.safeParse(valores)
  if (!validos.success) return { ok: false, error: "Revisa los nombres y apellidos." }
  return crearJuradoCon(await clientes(), validos.data)
}

export async function nuevaContrasena(juradoId: string): Promise<Resultado> {
  return nuevaContrasenaCon(await clientes(), juradoId)
}
