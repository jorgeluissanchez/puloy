/** TanStack Form + zod (Standard Schema) entrega issues; FieldError espera `{ message }`. */
export function aMensajes(errores: ReadonlyArray<unknown>): Array<{ message: string }> {
  return errores.flatMap((error) => {
    if (typeof error === "string") return [{ message: error }]
    if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
      return [{ message: error.message }]
    }
    return []
  })
}
