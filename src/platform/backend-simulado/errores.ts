import { HttpResponse } from "msw"

/** Igual que `raise exception '<codigo>'` en SQL: PostgREST responde 400 con `message` = código. */
export class ErrorBase extends Error {
  readonly codigoPg: string
  readonly estado: number

  constructor(mensaje: string, codigoPg = "P0001", estado = 400) {
    super(mensaje)
    this.codigoPg = codigoPg
    this.estado = estado
  }
}

/** Mismos textos que Postgres: el front busca el nombre de la restricción dentro del mensaje. */
export const violacionUnica = (restriccion: string) =>
  new ErrorBase(`duplicate key value violates unique constraint "${restriccion}"`, "23505", 409)
export const violacionFk = (restriccion: string) =>
  new ErrorBase(`update or delete violates foreign key constraint "${restriccion}"`, "23503", 409)
export const violacionCheck = (restriccion: string) =>
  new ErrorBase(`new row violates check constraint "${restriccion}"`, "23514", 400)
export const sinPermisoRls = () => new ErrorBase("new row violates row-level security policy", "42501", 403)

export function respuestaDeError(error: unknown) {
  if (error instanceof ErrorBase) {
    return HttpResponse.json(
      { code: error.codigoPg, message: error.message, details: null, hint: null },
      { status: error.estado },
    )
  }
  throw error
}
