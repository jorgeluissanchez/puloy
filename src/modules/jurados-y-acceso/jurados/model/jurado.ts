import { z } from "zod"

export interface Jurado {
  id: string
  nombre: string
  usuario: string
}

export interface Credenciales {
  usuario: string
  contrasena: string
}

export const esquemaJurado = z.object({
  nombres: z.string().trim().min(1, "Escribe los nombres").max(60, "Máximo 60 caracteres"),
  apellidos: z.string().trim().min(1, "Escribe los apellidos").max(60, "Máximo 60 caracteres"),
})

export type ValoresJurado = z.input<typeof esquemaJurado>
export type JuradoValido = z.output<typeof esquemaJurado>

export const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")

const PARTICULAS = new Set(["de", "del", "la", "las", "los", "y", "san"])

/** «De la Hoz Pérez» → «De la Hoz»: las partículas se pegan a la palabra siguiente. */
function primerApellido(apellidos: string) {
  const partes: string[] = []
  for (const palabra of apellidos.trim().split(/\s+/)) {
    partes.push(palabra)
    if (!PARTICULAS.has(normalizar(palabra))) break
  }
  return partes.join("")
}

/** Inicial del nombre + primer apellido, sin tildes ni ñ; si ya existe, se numera desde 2. */
export function generarUsuario(nombres: string, apellidos: string, existentes: readonly string[]) {
  const base = normalizar(nombres).slice(0, 1) + normalizar(primerApellido(apellidos))
  const ocupados = new Set(existentes)
  if (!ocupados.has(base)) return base
  let n = 2
  while (ocupados.has(`${base}${n}`)) n++
  return `${base}${n}`
}

const MAYUSCULAS = "ABCDEFGHJKLMNPQRSTUVWXYZ"
const MINUSCULAS = "abcdefghijkmnopqrstuvwxyz"
const NUMEROS = "23456789"
const TODOS = MAYUSCULAS + MINUSCULAS + NUMEROS

function aleatorio(max: number) {
  const valores = new Uint32Array(1)
  crypto.getRandomValues(valores)
  return (valores[0] ?? 0) % max
}

const elegir = (alfabeto: string) => alfabeto.charAt(aleatorio(alfabeto.length))

/** 12 caracteres con al menos una mayúscula, una minúscula y un número; sin 0/O/1/l/I. */
export function generarContrasena() {
  const caracteres = [elegir(MAYUSCULAS), elegir(MINUSCULAS), elegir(NUMEROS)]
  while (caracteres.length < 12) caracteres.push(elegir(TODOS))
  for (let i = caracteres.length - 1; i > 0; i--) {
    const j = aleatorio(i + 1)
    ;[caracteres[i], caracteres[j]] = [caracteres[j] ?? "", caracteres[i] ?? ""]
  }
  return caracteres.join("")
}
