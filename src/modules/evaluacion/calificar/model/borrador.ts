import type { ValoresCalificacion } from "./calificacion"

/** Almacén mínimo (localStorage en el navegador, un Map en los tests). */
export interface Almacen {
  getItem(clave: string): string | null
  setItem(clave: string, valor: string): void
  removeItem(clave: string): void
}

const claveDe = (grupoId: string) => `puloy:borrador-calificacion:${grupoId}`

/** El borrador sobrevive a una recarga, a la mala señal o a una sesión vencida: el jurado no repite las notas. */
export function leerBorrador(
  almacen: Almacen | undefined,
  grupoId: string,
  iniciales: ValoresCalificacion,
): ValoresCalificacion {
  const texto = almacen?.getItem(claveDe(grupoId))
  if (!texto) return iniciales
  try {
    const guardado = JSON.parse(texto) as Partial<ValoresCalificacion>
    const notas = { ...iniciales.notas }
    for (const id of Object.keys(notas)) {
      const nota = guardado.notas?.[id]
      if (typeof nota === "number" && Number.isInteger(nota) && nota >= 0 && nota <= 9) notas[id] = nota
    }
    return {
      notas,
      penalizada: guardado.penalizada === true,
      motivo: typeof guardado.motivo === "string" ? guardado.motivo : "",
    }
  } catch {
    return iniciales
  }
}

export function guardarBorrador(almacen: Almacen | undefined, grupoId: string, valores: ValoresCalificacion) {
  try {
    almacen?.setItem(claveDe(grupoId), JSON.stringify(valores))
  } catch {
    // Sin espacio o modo privado: el formulario sigue funcionando en memoria.
  }
}

export function borrarBorrador(almacen: Almacen | undefined, grupoId: string) {
  almacen?.removeItem(claveDe(grupoId))
}

export const tieneNotas = (valores: ValoresCalificacion) => Object.values(valores.notas).some((n) => n !== null)
